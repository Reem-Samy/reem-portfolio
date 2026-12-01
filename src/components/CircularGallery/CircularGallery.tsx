/*
 * Circular Gallery: an endless, curved row of cards that can be dragged,
 * swiped, scrolled sideways, stepped with the keyboard, and snaps to the
 * centre card.
 *
 * Adapted from the React Bits "Circular Gallery" component by David Haz
 * (https://reactbits.dev/components/circular-gallery), MIT + Commons Clause
 * license — see THIRD_PARTY_NOTICES.md. The motion model follows the
 * original: an eased follow of a scroll target, drag with velocity-based
 * inertia, snapping to the nearest card, endless wrapping, keyboard steps,
 * and pausing while off-screen. Changes for this portfolio:
 * - cards are real DOM elements rendered by the caller (rich content and
 *   links), positioned along a caller-defined curve (`pose`), instead of
 *   WebGL image quads — so it also works without WebGL;
 * - vertical wheel and vertical swipes are left to the page (only horizontal
 *   input moves the gallery), so normal scrolling is never captured;
 * - a drag never triggers the card's link; clicks/Enter open it;
 * - an external entrance progress (`setEntrance`) animates the cards in.
 */
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from 'react'
import styles from './CircularGallery.module.css'

/** Where a card sits for a given offset from the centre (in cards). */
export interface GalleryPose {
  /** Horizontal offset from the stage centre (px). */
  x: number
  /** Vertical offset from the stage centre (px, down is positive). */
  y: number
  /** Rotation (degrees, clockwise). */
  rotate: number
  scale: number
  opacity: number
  /** 1 for the centre card, falling to 0 for distant cards (drives emphasis styles). */
  focus: number
  /** -1 (left of centre) … 0 (centre) … 1 (right of centre). */
  side: number
}

export interface CircularGalleryHandle {
  goTo: (index: number) => void
  step: (direction: 1 | -1) => void
  /** Entrance progress, 0 (hidden below) → 1 (in place). */
  setEntrance: (progress: number) => void
}

export interface CardContext {
  index: number
  isActive: boolean
  /** True for repeated copies of an item (endless looping); hide them from assistive tech. */
  isClone: boolean
}

interface CircularGalleryProps<T> {
  items: readonly T[]
  getKey: (item: T) => string
  getLabel: (item: T) => string
  renderCard: (item: T, context: CardContext) => ReactNode
  pose: (offset: number) => GalleryPose
  /** Horizontal distance (px) that moves the gallery by one card when dragging. */
  slotWidth: number
  /** Card height (px), used for the entrance rise. */
  cardHeight: number
  /** Cards rendered on each side of the centre. */
  range: number
  /** Pointer, wheel and keyboard input are ignored until true. */
  interactive?: boolean
  /** Fades the cards back (for example while a card is opened in a preview). */
  dimmed?: boolean
  onActiveChange?: (index: number) => void
  ariaLabel: string
  className?: string
  ref?: Ref<CircularGalleryHandle>
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const wrap = (value: number, length: number) => ((value % length) + length) % length
const smooth = (value: number) => value * value * (3 - 2 * value)
const SCROLL_EASE = 0.1

export function CircularGallery<T>({
  items,
  getKey,
  getLabel,
  renderCard,
  pose,
  slotWidth,
  cardHeight,
  range,
  interactive = true,
  dimmed = false,
  onActiveChange,
  ariaLabel,
  className,
  ref,
}: CircularGalleryProps<T>) {
  const stageRef = useRef<HTMLDivElement>(null)
  const slotRefs = useRef(new Map<number, HTMLDivElement>())
  const count = items.length
  const [centerSlot, setCenterSlot] = useState(0)
  const [activeIndex, setActiveIndex] = useState(0)

  // Everything the animation loop reads, kept in a ref so it never re-subscribes.
  const engine = useRef({
    scroll: 0,
    target: 0,
    entrance: 1,
    raf: 0,
    last: 0,
    visible: true,
    reduce: false,
    drag: null as null | {
      id: number
      x0: number
      y0: number
      start: number
      moved: boolean
      samples: { x: number; t: number }[]
    },
    suppressClick: false,
    snapTimer: 0,
    centerSlot: 0,
    active: 0,
  })
  const settings = useRef({ pose, slotWidth, cardHeight, interactive, count, onActiveChange })
  useLayoutEffect(() => {
    settings.current = { pose, slotWidth, cardHeight, interactive, count, onActiveChange }
  })

  /** Applies every mounted card's transform for the current scroll and entrance. */
  const render = useCallback(() => {
    const e = engine.current
    const { pose: poseFor, cardHeight: height } = settings.current
    slotRefs.current.forEach((el, slot) => {
      const offset = slot - e.scroll
      const p = poseFor(offset)
      // Entrance: centre card first, then neighbours outward; each rises from below.
      const local = smooth(clamp((e.entrance * 1.6 - Math.min(Math.abs(offset), 3) * 0.2) / 1, 0, 1))
      const rise = (1 - local) * 0.55
      const tilt = (1 - local) * Math.sign(offset || 1) * 10
      el.style.transform =
        `translate(-50%, -50%) translate3d(${p.x}px, ${p.y + rise * height}px, 0) ` +
        `rotate(${p.rotate + tilt}deg) scale(${p.scale * (0.86 + 0.14 * local)})`
      el.style.opacity = String(p.opacity * local)
      el.style.zIndex = String(100 - Math.round(Math.abs(offset) * 10))
      el.style.setProperty('--focus', p.focus.toFixed(3))
      el.style.setProperty('--side', p.side.toFixed(3))
    })
  }, [])

  // One animation frame: ease the scroll toward its target, update the active card, draw.
  // Kept in a ref so the loop can reschedule itself.
  const tickRef = useRef<FrameRequestCallback>(() => undefined)
  useLayoutEffect(() => {
    tickRef.current = (now) => {
      const e = engine.current
      e.raf = 0
      if (!e.visible || document.hidden) return
      const dt = e.last ? clamp((now - e.last) / 1000, 0.0005, 0.05) : 1 / 60
      e.last = now
      const follow = e.reduce ? 1 : 1 - Math.pow(1 - SCROLL_EASE, dt * 60)
      e.scroll += (e.target - e.scroll) * follow
      if (Math.abs(e.target - e.scroll) < 0.0005) e.scroll = e.target

      const nearest = Math.round(e.drag ? e.scroll : e.target)
      if (nearest !== e.centerSlot) {
        e.centerSlot = nearest
        setCenterSlot(nearest)
      }
      const active = wrap(nearest, settings.current.count || 1)
      if (active !== e.active) {
        e.active = active
        setActiveIndex(active)
        settings.current.onActiveChange?.(active)
      }
      render()
      if (e.scroll !== e.target || e.drag) e.raf = requestAnimationFrame(tickRef.current)
      else e.last = 0
    }
  }, [render])

  const wake = useCallback(() => {
    const e = engine.current
    if (!e.raf && e.visible && !document.hidden) e.raf = requestAnimationFrame(tickRef.current)
  }, [])

  /** Moves to the copy of `index` nearest the current position. */
  const goTo = useCallback(
    (index: number) => {
      const e = engine.current
      const n = settings.current.count
      if (!n) return
      const base = Math.round(e.target)
      const delta = wrap(index - wrap(base, n) + Math.floor(n / 2), n) - Math.floor(n / 2)
      e.target = base + delta
      wake()
    },
    [wake],
  )

  useImperativeHandle(
    ref,
    () => ({
      goTo,
      step(direction) {
        engine.current.target = Math.round(engine.current.target) + direction
        wake()
      },
      setEntrance(progress) {
        engine.current.entrance = clamp(progress, 0, 1)
        render()
      },
    }),
    [goTo, render, wake],
  )

  const focusPending = useRef(false)
  useEffect(() => {
    if (!focusPending.current) return
    focusPending.current = false
    stageRef.current
      ?.querySelector<HTMLElement>('[data-active-card] a, [data-active-card] [tabindex="0"]')
      ?.focus({ preventScroll: true })
  }, [centerSlot])

  // Newly mounted cards (after the visible range moves) and layout changes apply immediately.
  useLayoutEffect(() => {
    render()
  }, [centerSlot, render, count, pose, cardHeight])

  // Input, visibility, and resize handling (React Bits interaction model).
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const e = engine.current
    e.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const snap = () => {
      e.target = Math.round(e.target)
      wake()
    }

    const onPointerDown = (event: PointerEvent) => {
      if (!settings.current.interactive || event.button !== 0) return
      e.drag = {
        id: event.pointerId,
        x0: event.clientX,
        y0: event.clientY,
        start: e.target,
        moved: false,
        samples: [],
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      const drag = e.drag
      if (!drag || drag.id !== event.pointerId) return
      const dx = event.clientX - drag.x0
      const dy = event.clientY - drag.y0
      if (!drag.moved && Math.hypot(dx, dy) > 6) {
        // A vertical swipe on touch belongs to the page.
        if (Math.abs(dy) > Math.abs(dx) && event.pointerType !== 'mouse') {
          e.drag = null
          return
        }
        drag.moved = true
        stage.setPointerCapture(event.pointerId)
        stage.setAttribute('data-dragging', '')
      }
      if (drag.moved) {
        e.target = drag.start - dx / settings.current.slotWidth
        drag.samples.push({ x: event.clientX, t: performance.now() })
        if (drag.samples.length > 6) drag.samples.shift()
        wake()
      }
    }

    const endDrag = (event: PointerEvent, cancelled: boolean) => {
      const drag = e.drag
      if (!drag || drag.id !== event.pointerId) return
      e.drag = null
      stage.removeAttribute('data-dragging')
      if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId)
      if (!drag.moved) return
      e.suppressClick = true
      if (!cancelled && drag.samples.length > 1) {
        const a = drag.samples[0]
        const b = drag.samples[drag.samples.length - 1]
        const speed = ((b.x - a.x) / Math.max(b.t - a.t, 16)) * 1000
        // Inertia, capped so a fast flick moves at most about one and a half cards.
        e.target -= clamp((speed * 0.18) / settings.current.slotWidth, -1.5, 1.5)
      }
      snap()
    }
    const onPointerUp = (event: PointerEvent) => endDrag(event, false)
    const onPointerCancel = (event: PointerEvent) => endDrag(event, true)

    // A drag ends with a click on whatever card is under the pointer: swallow it.
    const onClickCapture = (event: MouseEvent) => {
      if (!e.suppressClick) return
      e.suppressClick = false
      event.preventDefault()
      event.stopPropagation()
    }

    // Only sideways wheel/trackpad movement drives the gallery; vertical scrolls the page.
    const onWheel = (event: WheelEvent) => {
      if (!settings.current.interactive) return
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
      event.preventDefault()
      e.target += event.deltaX / settings.current.slotWidth
      window.clearTimeout(e.snapTimer)
      e.snapTimer = window.setTimeout(snap, 140)
      wake()
    }

    const resize = new ResizeObserver(() => render())
    resize.observe(stage)
    const visibility = new IntersectionObserver(([entry]) => {
      e.visible = entry.isIntersecting
      if (e.visible) {
        e.last = 0
        wake()
      }
    })
    visibility.observe(stage)
    const onVisibility = () => {
      e.last = 0
      wake()
    }

    stage.addEventListener('pointerdown', onPointerDown)
    stage.addEventListener('pointermove', onPointerMove)
    stage.addEventListener('pointerup', onPointerUp)
    stage.addEventListener('pointercancel', onPointerCancel)
    stage.addEventListener('click', onClickCapture, true)
    stage.addEventListener('wheel', onWheel, { passive: false })
    document.addEventListener('visibilitychange', onVisibility)
    render()

    return () => {
      cancelAnimationFrame(e.raf)
      e.raf = 0
      window.clearTimeout(e.snapTimer)
      resize.disconnect()
      visibility.disconnect()
      stage.removeEventListener('pointerdown', onPointerDown)
      stage.removeEventListener('pointermove', onPointerMove)
      stage.removeEventListener('pointerup', onPointerUp)
      stage.removeEventListener('pointercancel', onPointerCancel)
      stage.removeEventListener('click', onClickCapture, true)
      stage.removeEventListener('wheel', onWheel)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [render, wake])

  // Arrow keys step through projects and keep focus on the centred card.
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!interactive || !count) return
    const steps: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 }
    let next: number | null = null
    if (event.key in steps) next = wrap(engine.current.active + steps[event.key], count)
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = count - 1
    if (next === null) return
    event.preventDefault()
    // Keep keyboard focus on the centred card once the new one has rendered.
    focusPending.current = stageRef.current?.contains(document.activeElement) ?? false
    goTo(next)
  }

  const slots: number[] = []
  if (count) for (let slot = centerSlot - range; slot <= centerSlot + range; slot++) slots.push(slot)

  return (
    <div
      className={[styles.gallery, className].filter(Boolean).join(' ')}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
    >
      <div
        ref={stageRef}
        className={styles.stage}
        data-interactive={interactive || undefined}
        data-dimmed={dimmed || undefined}
      >
        {slots.map((slot) => {
          const index = wrap(slot, count)
          const item = items[index]
          const isCentre = slot === centerSlot
          // Of several copies of one item, the one nearest the centre is canonical; the rest are clones.
          const canonical = slots
            .filter((other) => wrap(other, count) === index)
            .reduce((best, other) =>
              Math.abs(other - centerSlot) < Math.abs(best - centerSlot) ? other : best,
            )
          const isClone = slot !== canonical
          return (
            <div
              key={`${slot}-${getKey(item)}`}
              ref={(el) => {
                if (el) slotRefs.current.set(slot, el)
                else slotRefs.current.delete(slot)
              }}
              className={styles.slot}
              data-active-card={isCentre || undefined}
              aria-hidden={isClone || undefined}
              inert={isClone || undefined}
            >
              {renderCard(item, { index, isActive: isCentre, isClone })}
            </div>
          )
        })}
      </div>
      <p className="visually-hidden" aria-live="polite">
        {count ? `${getLabel(items[activeIndex])}, project ${activeIndex + 1} of ${count}` : ''}
      </p>
    </div>
  )
}
