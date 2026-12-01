import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import styles from './OrbitCards.module.css'

/**
 * Cards orbiting a centre object, adapted from React Bits "Orbit Images"
 * (reactbits.dev/animations/orbit-images, by Dominik Koch; MIT + Commons
 * Clause — see THIRD_PARTY_NOTICES.md).
 *
 * Kept from the original engine: the orbit is sampled into a lookup table;
 * items are spread evenly along it and moved with transforms only; depth
 * comes from each item's height on the ellipse (items at the back shrink,
 * dim and sit behind the centre object, items at the front grow and sit in
 * front of it); the orbit line is drawn twice so its front half passes in
 * front of the centre; an intro spreads the items out from the front while
 * the line draws in; rendering stops off screen and with reduced motion.
 *
 * Adapted for skill cards: rectangular items with a minimum on-screen size;
 * a slight perspective tilt towards the centre; hovering a card pauses the
 * orbit at once and eases that card to the front, larger, until the pointer
 * leaves (the orbit then resumes from where it stopped); on touch screens a
 * tap selects a card the same way, and tapping elsewhere releases it; fixed
 * markers (labels, light dots) sit on the orbit line. Dragging and
 * click-to-front were removed.
 */

export interface OrbitGeometry {
  /** Ellipse radii in orbit units. */
  radiusX: number
  radiusY: number
  /** Tilt of the ellipse, in degrees. */
  rotation: number
  /** Card size in orbit units. */
  itemWidth: number
  itemHeight: number
  /** Smallest on-screen card width, in px (cards never shrink below this at the front). */
  minItemWidth: number
}

export interface OrbitMarker {
  key: string
  /** Position on the ellipse: 0° = right, 90° = bottom (before the ellipse's tilt). */
  angle: number
  content: ReactNode
  className?: string
}

interface OrbitCardsProps<T> {
  items: T[]
  getKey: (item: T) => string
  renderItem: (item: T) => ReactNode
  geometry: OrbitGeometry
  /** Seconds per revolution. */
  duration?: number
  /** 0…1: how much items shrink and dim at the back. */
  depth?: number
  /** Extra scale of a hovered / selected card. */
  hoverScale?: number
  centerContent?: ReactNode
  markers?: OrbitMarker[]
  /** The intro (and motion) starts once this turns true. */
  active?: boolean
  className?: string
  ariaLabel?: string
}

const SAMPLES = 720
const FRONT_GROW = 0.3
const BACK_SHRINK = 0.45
const BACK_DIM = 0.55
const INTRO_SPREAD = 1.4
const INTRO_FADE = 0.5
const MAX_TILT = 16
const BASE = 2000

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const wrapSigned = (value: number) => value - Math.round(value)
const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5)

interface Config {
  geometry: OrbitGeometry
  duration: number
  depth: number
  hoverScale: number
  active: boolean
}

interface ItemState {
  el: HTMLElement
  boost: number
  t: string
  o: string
  z: string
}

const createEngine = (
  root: HTMLDivElement,
  config: { current: Config },
  setAspect: (aspect: number) => void,
) => {
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  const st = {
    lut: null as Float32Array | null,
    length: 0,
    front: 0,
    yMid: 0,
    yHalf: 1,
    center: [BASE / 2, BASE / 2] as [number, number],
    span: [1, 1] as [number, number],
    width: 0,
    height: 0,
    scale: 0,
    cardW: 0,
    cardH: 0,
    items: [] as ItemState[],
    markers: [] as HTMLElement[],
    strokes: [] as SVGPathElement[],
    lap: 0,
    speed: 0,
    hovered: -1,
    selected: -1,
    introStart: -1,
    introDone: false,
    visible: false,
    reduced: motionQuery.matches,
    raf: 0,
    last: 0,
    destroyed: false,
  }

  const collect = () => {
    st.items = Array.from(root.querySelectorAll<HTMLElement>('[data-orbit-item]')).map((el) => ({
      el,
      boost: 0,
      t: '',
      o: '',
      z: '',
    }))
    st.markers = Array.from(root.querySelectorAll<HTMLElement>('[data-orbit-marker]'))
    st.strokes = Array.from(root.querySelectorAll<SVGPathElement>('[data-orbit-stroke]'))
  }

  const build = () => {
    const { geometry } = config.current
    const path = root.querySelector<SVGPathElement>('[data-orbit-path]')
    let length: number
    try {
      length = path ? path.getTotalLength() : 0
    } catch {
      length = 0
    }
    if (!path || !length || !isFinite(length)) {
      st.lut = null
      return
    }
    const lut = new Float32Array(SAMPLES * 2)
    const angle = (geometry.rotation * Math.PI) / 180
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const origin = BASE / 2
    let x0 = Infinity
    let x1 = -Infinity
    let y0 = Infinity
    let y1 = -Infinity
    let front = 0
    for (let i = 0; i < SAMPLES; i++) {
      const point = path.getPointAtLength((i / SAMPLES) * length)
      const dx = point.x - origin
      const dy = point.y - origin
      const x = origin + dx * cos - dy * sin
      const y = origin + dx * sin + dy * cos
      lut[i * 2] = x
      lut[i * 2 + 1] = y
      x0 = Math.min(x0, x)
      x1 = Math.max(x1, x)
      y0 = Math.min(y0, y)
      y1 = Math.max(y1, y)
      if (y > lut[front * 2 + 1] + 1e-6) front = i
    }
    st.lut = lut
    st.length = length
    st.front = front / SAMPLES
    st.yMid = (y0 + y1) / 2
    st.yHalf = Math.max(1e-3, (y1 - y0) / 2)
    st.center = [(x0 + x1) / 2, (y0 + y1) / 2]
    st.span = [x1 - x0, y1 - y0]
    const grow = (1 + clamp(config.current.depth, 0, 1) * FRONT_GROW) * config.current.hoverScale
    setAspect((st.span[0] + geometry.itemWidth * grow) / (st.span[1] + geometry.itemHeight * grow))
  }

  /** Scale (orbit units → px) and card size, keeping cards readable and everything inside the box. */
  const layout = () => {
    const { geometry, depth, hoverScale } = config.current
    st.width = root.clientWidth
    st.height = root.clientHeight
    if (!st.lut || !st.width || !st.height) return
    const grow = (1 + clamp(depth, 0, 1) * FRONT_GROW) * hoverScale
    const ratio = geometry.itemHeight / geometry.itemWidth
    let scale = Math.min(
      st.width / (st.span[0] + geometry.itemWidth * grow),
      st.height / (st.span[1] + geometry.itemHeight * grow),
    )
    let cardW = geometry.itemWidth * scale
    if (cardW < geometry.minItemWidth) {
      cardW = Math.min(geometry.minItemWidth, st.width / grow)
      scale = Math.max(
        0.05,
        Math.min((st.width - cardW * grow) / st.span[0], (st.height - cardW * ratio * grow) / st.span[1]),
      )
    }
    st.scale = scale
    st.cardW = cardW
    st.cardH = cardW * ratio
    root.style.setProperty('--orbit-card-w', `${cardW.toFixed(2)}px`)
    root.style.setProperty('--orbit-card-h', `${st.cardH.toFixed(2)}px`)
    const vw = st.width / scale
    const vh = st.height / scale
    const [cx, cy] = st.center
    root.querySelectorAll('[data-orbit-svg]').forEach((svg) => {
      svg.setAttribute('viewBox', `${cx - vw / 2} ${cy - vh / 2} ${vw} ${vh}`)
    })
    const clip = root.querySelector('[data-orbit-clip]')
    if (clip) {
      clip.setAttribute('x', String(cx - vw))
      clip.setAttribute('y', String(st.yMid))
      clip.setAttribute('width', String(vw * 2))
      clip.setAttribute('height', String(vh * 2))
    }
    // Fixed markers on the line.
    const angle = (geometry.rotation * Math.PI) / 180
    for (const marker of st.markers) {
      const a = (Number(marker.dataset.angle) * Math.PI) / 180
      const ex = geometry.radiusX * Math.cos(a)
      const ey = geometry.radiusY * Math.sin(a)
      const x = BASE / 2 + ex * Math.cos(angle) - ey * Math.sin(angle)
      const y = BASE / 2 + ex * Math.sin(angle) + ey * Math.cos(angle)
      marker.style.left = `${(x - cx) * scale + st.width / 2}px`
      marker.style.top = `${(y - cy) * scale + st.height / 2}px`
      const d = clamp((y - st.yMid) / st.yHalf, -1, 1)
      // On the line: under every card, in front of the centre only on the front half.
      marker.style.zIndex = String(d <= 0 ? 5 : 106)
    }
  }

  const sample = (u: number): [number, number] => {
    const lut = st.lut as Float32Array
    const f = (((u % 1) + 1) % 1) * SAMPLES
    const i0 = Math.floor(f) % SAMPLES
    const i1 = (i0 + 1) % SAMPLES
    const t = f - Math.floor(f)
    return [
      lut[i0 * 2] + (lut[i1 * 2] - lut[i0 * 2]) * t,
      lut[i0 * 2 + 1] + (lut[i1 * 2 + 1] - lut[i0 * 2 + 1]) * t,
    ]
  }

  const applyDash = (reveal: number) => {
    for (const stroke of st.strokes) {
      if (reveal < 1) {
        stroke.style.strokeDasharray = `${st.length} ${st.length}`
        stroke.style.strokeDashoffset = String(st.length * (1 - reveal))
      } else {
        stroke.style.strokeDasharray = ''
        stroke.style.strokeDashoffset = ''
      }
    }
  }

  const write = (
    it: ItemState,
    key: 't' | 'o' | 'z',
    prop: 'transform' | 'opacity' | 'zIndex',
    value: string,
  ) => {
    if (it[key] !== value) {
      it[key] = value
      it.el.style[prop] = value
    }
  }

  const render = (now: number) => {
    const { depth: rawDepth, hoverScale, geometry } = config.current
    if (!st.lut || !st.scale) return
    const depth = clamp(rawDepth, 0, 1)
    const count = st.items.length
    const [cx, cy] = st.center
    const introRunning = st.introStart >= 0
    const elapsed = introRunning ? (now - st.introStart) / 1000 : 0
    const spread = introRunning ? easeOutQuint(clamp(elapsed / INTRO_SPREAD, 0, 1)) : 1
    const appear = introRunning ? clamp(elapsed / INTRO_FADE, 0, 1) : 1
    for (let i = 0; i < count; i++) {
      const it = st.items[i]
      let u = st.lap + i / count
      if (introRunning) u = st.front + wrapSigned(u - st.front) * spread
      const [x, y] = sample(u)
      const d = clamp((y - st.yMid) / st.yHalf, -1, 1)
      const w = (d + 1) / 2
      const base = 1 + depth * (FRONT_GROW * w - BACK_SHRINK * (1 - w))
      const lifted = (1 + depth * FRONT_GROW) * hoverScale
      const b = it.boost
      let scale = base + (lifted - base) * b
      let opacity = 1 - depth * BACK_DIM * (1 - w) * (1 - b)
      if (introRunning) {
        scale *= 0.7 + 0.3 * appear
        opacity *= appear * appear * (3 - 2 * appear)
      }
      // Tilt towards the centre (as in the design), flattening when lifted.
      const side = clamp((x - cx) / geometry.radiusX, -1, 1)
      const tilt = -side * MAX_TILT * (1 - b)
      const sx = (x - cx) * st.scale + st.width / 2 - st.cardW / 2
      const sy = (y - cy) * st.scale + st.height / 2 - st.cardH / 2
      let z = depth > 0 ? (d <= 0 ? 10 + Math.round((d + 1) * 80) : 110 + Math.round(d * 80)) : 1
      if (b > 0.01) z = 300 + Math.round(b * 10)
      write(
        it,
        't',
        'transform',
        `translate3d(${sx.toFixed(2)}px, ${sy.toFixed(2)}px, 0) perspective(900px) rotateY(${tilt.toFixed(2)}deg) scale(${scale.toFixed(4)})`,
      )
      write(it, 'o', 'opacity', opacity > 0.999 ? '' : opacity.toFixed(3))
      write(it, 'z', 'zIndex', String(z))
    }
    if (introRunning) applyDash(easeOutQuint(clamp(elapsed / INTRO_SPREAD, 0, 1)))
  }

  const frame = (now: number) => {
    st.raf = 0
    if (st.destroyed) return
    const cfg = config.current
    const dt = st.last ? clamp((now - st.last) / 1000, 0, 0.1) : 0
    st.last = now
    let busy = false

    // Intro: once active and on screen.
    if (st.lut && st.scale && st.introStart === -1 && !st.introDone && st.visible && cfg.active) {
      root.removeAttribute('data-intro')
      if (st.reduced) {
        st.introDone = true
        applyDash(1)
      } else {
        st.introStart = now
      }
    }
    if (st.introStart >= 0) {
      if ((now - st.introStart) / 1000 >= INTRO_SPREAD) {
        st.introStart = -2
        st.introDone = true
        applyDash(1)
      } else {
        busy = true
      }
    }

    // Speed: an instant stop while a card is hovered or selected; a soft restart afterwards.
    const holding = st.hovered >= 0 || st.selected >= 0
    const want = !cfg.active || st.reduced || holding ? 0 : 1
    if (holding || want === 0) {
      st.speed = 0
    } else if (st.speed !== want) {
      st.speed += (want - st.speed) * (1 - Math.exp(-dt / 0.35))
      if (Math.abs(st.speed - want) < 0.002) st.speed = want
      busy = true
    }
    if (st.speed > 0 && cfg.duration > 0) {
      st.lap += (dt * st.speed) / cfg.duration
      st.lap -= Math.floor(st.lap)
      busy = true
    }

    // Ease each card's lift towards its target.
    const focus = st.selected >= 0 ? st.selected : st.hovered
    for (let i = 0; i < st.items.length; i++) {
      const it = st.items[i]
      const target = i === focus ? 1 : 0
      if (it.boost !== target) {
        it.boost += (target - it.boost) * (1 - Math.exp(-dt / 0.14))
        if (Math.abs(it.boost - target) < 0.003) it.boost = target
        it.el.toggleAttribute('data-lifted', target === 1)
        busy = true
      }
    }

    render(now)
    if (busy && st.visible && !st.destroyed) st.raf = requestAnimationFrame(frame)
  }

  const wake = () => {
    if (st.raf || st.destroyed || !st.visible) return
    st.last = 0
    st.raf = requestAnimationFrame(frame)
  }

  const itemIndex = (target: EventTarget | null) => {
    const el = target instanceof Element ? target.closest('[data-orbit-item]') : null
    return el && root.contains(el) ? Number(el.getAttribute('data-orbit-item')) : -1
  }

  let lastPointer = 'mouse'
  const onPointerDown = (event: PointerEvent) => {
    lastPointer = event.pointerType
  }
  const onOver = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    const index = itemIndex(event.target)
    if (index !== st.hovered) {
      st.hovered = index
      wake()
    }
  }
  const onLeave = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    st.hovered = -1
    wake()
  }
  // Touch / pen: a tap selects a card (and stops the orbit); tapping it again releases it.
  const onClick = (event: MouseEvent) => {
    if (lastPointer === 'mouse') return
    const index = itemIndex(event.target)
    if (index < 0) return
    st.selected = st.selected === index ? -1 : index
    root.toggleAttribute('data-holding', st.selected >= 0)
    wake()
  }
  // Tapping anywhere outside the selected card releases it.
  const onDocumentDown = (event: PointerEvent) => {
    if (st.selected < 0) return
    const index = itemIndex(event.target)
    if (index === st.selected) return
    if (index >= 0) return // another card: handled by its click
    st.selected = -1
    root.removeAttribute('data-holding')
    wake()
  }
  // Keyboard: focusing a card lifts it like a hover.
  const onFocusIn = (event: FocusEvent) => {
    const index = itemIndex(event.target)
    if (index >= 0) {
      st.hovered = index
      wake()
    }
  }
  const onFocusOut = () => {
    st.hovered = -1
    wake()
  }
  const onMotion = () => {
    st.reduced = motionQuery.matches
    wake()
  }

  root.addEventListener('pointerdown', onPointerDown)
  root.addEventListener('pointerover', onOver)
  root.addEventListener('pointerleave', onLeave)
  root.addEventListener('click', onClick)
  root.addEventListener('focusin', onFocusIn)
  root.addEventListener('focusout', onFocusOut)
  document.addEventListener('pointerdown', onDocumentDown)
  motionQuery.addEventListener('change', onMotion)

  const resizeObserver = new ResizeObserver(() => {
    layout()
    render(performance.now())
    wake()
  })
  resizeObserver.observe(root)

  const intersection = new IntersectionObserver(
    (entries) => {
      st.visible = entries[entries.length - 1].isIntersecting
      if (st.visible) wake()
    },
    { threshold: 0.05 },
  )
  intersection.observe(root)

  const onVisibility = () => {
    if (!document.hidden) wake()
  }
  document.addEventListener('visibilitychange', onVisibility)

  return {
    refresh: () => {
      collect()
      build()
      layout()
      render(performance.now())
      wake()
    },
    wake,
    destroy: () => {
      st.destroyed = true
      if (st.raf) cancelAnimationFrame(st.raf)
      root.removeEventListener('pointerdown', onPointerDown)
      root.removeEventListener('pointerover', onOver)
      root.removeEventListener('pointerleave', onLeave)
      root.removeEventListener('click', onClick)
      root.removeEventListener('focusin', onFocusIn)
      root.removeEventListener('focusout', onFocusOut)
      document.removeEventListener('pointerdown', onDocumentDown)
      document.removeEventListener('visibilitychange', onVisibility)
      motionQuery.removeEventListener('change', onMotion)
      resizeObserver.disconnect()
      intersection.disconnect()
    },
  }
}

export function OrbitCards<T>({
  items,
  getKey,
  renderItem,
  geometry,
  duration = 60,
  depth = 0.6,
  hoverScale = 1.18,
  centerContent,
  markers = [],
  active = true,
  className,
  ariaLabel,
}: OrbitCardsProps<T>) {
  const rootRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<ReturnType<typeof createEngine> | null>(null)
  const clipId = useId().replace(/:/g, '')
  const [aspect, setAspect] = useState(2)
  const config = useRef<Config>({ geometry, duration, depth, hoverScale, active })

  useEffect(() => {
    config.current = { geometry, duration, depth, hoverScale, active }
  })

  const center = BASE / 2
  const path = useMemo(() => {
    const { radiusX: rx, radiusY: ry } = geometry
    return `M ${center - rx} ${center} A ${rx} ${ry} 0 1 0 ${center + rx} ${center} A ${rx} ${ry} 0 1 0 ${center - rx} ${center}`
  }, [center, geometry])

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const engine = createEngine(root, config, setAspect)
    engineRef.current = engine
    return () => {
      engine.destroy()
      engineRef.current = null
    }
  }, [])

  useLayoutEffect(() => {
    engineRef.current?.refresh()
  }, [path, geometry, depth, hoverScale, items.length, markers.length, aspect])

  // Starting (or props changing) wakes the loop.
  useEffect(() => {
    engineRef.current?.wake()
  }, [active, duration])

  const stroke = (
    <path
      data-orbit-stroke=""
      d={path}
      fill="none"
      className={styles.line}
      transform={`rotate(${geometry.rotation} ${center} ${center})`}
    />
  )

  return (
    <div
      ref={rootRef}
      className={[styles.orbit, className].filter(Boolean).join(' ')}
      style={{ aspectRatio: String(aspect) }}
      data-intro=""
      role="list"
      aria-label={ariaLabel}
    >
      <svg className={styles.svg} data-orbit-svg="" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={`${clipId}-line`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f89722" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#fade85" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#d387fe" stopOpacity="0.5" />
          </linearGradient>
        </defs>
        <path
          data-orbit-path=""
          d={path}
          fill="none"
          stroke="none"
          transform={`rotate(${geometry.rotation} ${center} ${center})`}
        />
        <g stroke={`url(#${clipId}-line)`}>{stroke}</g>
      </svg>
      {/* The front half of the line passes in front of the centre object. */}
      <svg
        className={`${styles.svg} ${styles.svgFront}`}
        data-orbit-svg=""
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
            <rect data-orbit-clip="" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`} stroke={`url(#${clipId}-line)`}>
          {stroke}
        </g>
      </svg>

      {items.map((item, index) => (
        <div key={getKey(item)} className={styles.item} data-orbit-item={index} role="listitem">
          {renderItem(item)}
        </div>
      ))}

      {markers.map((marker) => (
        <div
          key={marker.key}
          className={[styles.marker, marker.className].filter(Boolean).join(' ')}
          data-orbit-marker=""
          data-angle={marker.angle}
          aria-hidden="true"
        >
          {marker.content}
        </div>
      ))}

      {centerContent && (
        <div className={styles.center} aria-hidden="true">
          {centerContent}
        </div>
      )}
    </div>
  )
}
