import {
  useEffect,
  useRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import styles from './HoloCard.module.css'

/**
 * A card that tilts towards the pointer and catches the light like holo
 * foil — adapted from React Bits "Holo Card"
 * (reactbits.dev/components/holo-card, MIT + Commons Clause — see
 * THIRD_PARTY_NOTICES.md).
 *
 * Kept from the original: its motion engine — spring physics (sub-stepped)
 * for the tilt, the light position and the lift; the tilt following the
 * pointer up to `tiltMax`; the slight enlargement on hover; a gentle idle
 * drift of tilt and light while nobody is pointing at it; the soft shadow
 * shifting with the tilt; rendering paused off screen and once settled; touch
 * handled by press-and-drag; no motion with reduced motion.
 *
 * Adapted: the original paints rainbow foil over an image with a WebGL
 * shader. These cards are live HTML (text, icons), so the light is drawn
 * with layered CSS instead, driven by the same light position: a warm glare
 * following the light, a faint gold foil shimmer whose bands slide with it,
 * and a gold highlight on the border that turns towards the light. Gold
 * only — no rainbow.
 */

interface HoloCardProps {
  children: ReactNode
  /** Largest tilt, in degrees. */
  tiltMax?: number
  /** Scale while pointed at. */
  hoverScale?: number
  /** Gentle drift of tilt and light while idle. */
  idle?: boolean
  className?: string
}

const PERSPECTIVE = 1100

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const spring = (
  value: number,
  velocity: number,
  target: number,
  stiffness: number,
  damping: number,
  dt: number,
) => {
  const next = velocity + ((target - value) * stiffness - velocity * damping) * dt
  return [value + next * dt, next] as const
}

export function HoloCard({
  children,
  tiltMax = 9,
  hoverScale = 1.04,
  idle = true,
  className,
}: HoloCardProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const rotorRef = useRef<HTMLDivElement>(null)
  const shadowRef = useRef<HTMLSpanElement>(null)
  const pointerRef = useRef({ x: 0.5, y: 0.5, inside: false })
  const wakeRef = useRef<(() => void) | null>(null)
  const settingsRef = useRef({ tiltMax, hoverScale, idle })

  useEffect(() => {
    settingsRef.current = { tiltMax: clamp(tiltMax, 0, 45), hoverScale: clamp(hoverScale, 0.8, 1.3), idle }
    wakeRef.current?.()
  })

  useEffect(() => {
    const root = rootRef.current
    const rotor = rotorRef.current
    if (!root || !rotor) return undefined
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const state = {
      tiltX: 0,
      tiltY: 0,
      tiltVX: 0,
      tiltVY: 0,
      lightX: 0.36,
      lightY: 0.26,
      lightVX: 0,
      lightVY: 0,
      lift: 1,
      liftV: 0,
      clock: Math.random() * 40,
    }
    let raf = 0
    let last = 0
    let visible = true
    let alive = true
    let calm = 0

    const paint = () => {
      rotor.style.transform = `perspective(${PERSPECTIVE}px) scale(${state.lift}) rotateX(${state.tiltX}deg) rotateY(${state.tiltY}deg)`
      // Light position and how much the card is "awake" (tilted or lifted) drive the CSS light layers.
      const awake = clamp(
        (Math.abs(state.tiltX) + Math.abs(state.tiltY)) / Math.max(1, settingsRef.current.tiltMax) +
          (state.lift - 1) * 12,
        0,
        1,
      )
      const angle = (Math.atan2(state.lightY - 0.5, state.lightX - 0.5) * 180) / Math.PI + 90
      rotor.style.setProperty('--hc-x', `${(state.lightX * 100).toFixed(2)}%`)
      rotor.style.setProperty('--hc-y', `${(state.lightY * 100).toFixed(2)}%`)
      rotor.style.setProperty('--hc-angle', `${angle.toFixed(1)}deg`)
      rotor.style.setProperty('--hc-awake', awake.toFixed(3))
      if (shadowRef.current) {
        shadowRef.current.style.transform = `translate(${-state.tiltY * 0.7}px, ${state.tiltX * 0.7}px) scale(${0.92 + (state.lift - 1) * 1.5})`
      }
    }

    const tick = (now: number) => {
      raf = 0
      if (!alive) return
      const dt = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000))
      last = now
      const s = settingsRef.current
      const pointer = pointerRef.current
      let targetX = 0
      let targetY = 0
      let lightX = 0.36
      let lightY = 0.26
      let lift = 1
      const drifting = s.idle && !reduce && !pointer.inside
      if (pointer.inside && !reduce) {
        targetX = (0.5 - pointer.y) * 2 * s.tiltMax
        targetY = (pointer.x - 0.5) * 2 * s.tiltMax
        lightX = pointer.x
        lightY = pointer.y
        lift = s.hoverScale
      } else if (drifting) {
        state.clock += dt
        const t = state.clock
        targetX = Math.sin(t * 0.7) * s.tiltMax * 0.22
        targetY = Math.sin(t * 0.53 + 1.2) * s.tiltMax * 0.32
        lightX = 0.5 + Math.sin(t * 0.41) * 0.42
        lightY = 0.38 + Math.sin(t * 0.33 + 0.6) * 0.3
      }
      const steps = Math.ceil(dt / (1 / 240))
      const h = dt / steps
      for (let i = 0; i < steps; i++) {
        ;[state.tiltX, state.tiltVX] = spring(state.tiltX, state.tiltVX, targetX, 150, 16, h)
        ;[state.tiltY, state.tiltVY] = spring(state.tiltY, state.tiltVY, targetY, 150, 16, h)
        ;[state.lightX, state.lightVX] = spring(state.lightX, state.lightVX, lightX, 220, 30, h)
        ;[state.lightY, state.lightVY] = spring(state.lightY, state.lightVY, lightY, 220, 30, h)
        ;[state.lift, state.liftV] = spring(state.lift, state.liftV, lift, 320, 30, h)
      }
      paint()
      const motion =
        Math.abs(state.tiltVX) +
        Math.abs(state.tiltVY) +
        Math.abs(state.liftV) * 40 +
        (Math.abs(state.lightVX) + Math.abs(state.lightVY)) * 60 +
        Math.abs(state.tiltX - targetX) +
        Math.abs(state.tiltY - targetY)
      calm = motion > 0.02 ? 0 : calm + dt
      if (!visible || (!drifting && !pointer.inside && calm > 0.3)) return
      raf = requestAnimationFrame(tick)
    }

    const wake = () => {
      if (raf || !alive) return
      calm = 0
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
    wakeRef.current = wake

    const visibility = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting)
      if (visible) wake()
    })
    visibility.observe(root)
    paint()
    wake()

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      wakeRef.current = null
      visibility.disconnect()
    }
  }, [])

  const track = (event: ReactPointerEvent<HTMLDivElement>) => {
    // Touch: only a press tilts the card (a plain swipe keeps scrolling the page).
    if (event.pointerType === 'touch' && event.type === 'pointermove' && !event.buttons) return
    const rect = event.currentTarget.getBoundingClientRect()
    pointerRef.current = {
      x: clamp((event.clientX - rect.left) / rect.width, 0, 1),
      y: clamp((event.clientY - rect.top) / rect.height, 0, 1),
      inside: true,
    }
    wakeRef.current?.()
  }

  const leave = () => {
    pointerRef.current = { ...pointerRef.current, inside: false }
    wakeRef.current?.()
  }

  return (
    <div
      ref={rootRef}
      className={[styles.holo, className].filter(Boolean).join(' ')}
      onPointerEnter={track}
      onPointerMove={track}
      onPointerDown={track}
      onPointerUp={(event) => event.pointerType === 'touch' && leave()}
      onPointerLeave={leave}
      onPointerCancel={leave}
      style={{ '--hc-perspective': `${PERSPECTIVE}px` } as CSSProperties}
    >
      <span ref={shadowRef} className={styles.shadow} aria-hidden="true" />
      <div ref={rotorRef} className={styles.rotor}>
        {children}
        <span className={styles.shimmer} aria-hidden="true" />
        <span className={styles.glare} aria-hidden="true" />
        <span className={styles.edge} aria-hidden="true" />
      </div>
    </div>
  )
}
