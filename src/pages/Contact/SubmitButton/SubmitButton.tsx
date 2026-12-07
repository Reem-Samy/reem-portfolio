import { gsap } from 'gsap'
import { useRef, type PointerEvent } from 'react'
import styles from './SubmitButton.module.css'

export type SubmitState = 'idle' | 'submitting' | 'success'

interface SubmitButtonProps {
  state: SubmitState
  disabled?: boolean
}

type Side = 'top' | 'bottom' | 'left' | 'right'
/** Where the fill waits off each side (percent of its own size). */
const OFFSETS: Record<Side, { xPercent: number; yPercent: number }> = {
  top: { xPercent: 0, yPercent: -100 },
  bottom: { xPercent: 0, yPercent: 100 },
  left: { xPercent: -100, yPercent: 0 },
  right: { xPercent: 100, yPercent: 0 },
}

/** The side of the button nearest to a point (where the pointer came in or left). */
function nearestSide(event: PointerEvent<HTMLElement>): Side {
  const rect = event.currentTarget.getBoundingClientRect()
  const distances: [Side, number][] = [
    ['top', event.clientY - rect.top],
    ['bottom', rect.bottom - event.clientY],
    ['left', (event.clientX - rect.left) * (rect.height / rect.width)],
    ['right', (rect.right - event.clientX) * (rect.height / rect.width)],
  ]
  return distances.sort((a, b) => a[1] - b[1])[0][0]
}

/**
 * SEND MESSAGE (reference: laboiteaslides.fr, whose buttons fill with a
 * colour that pours in from the side the pointer enters, its leading edge
 * curved, and drains out the side it leaves). Here the square-cut orange
 * button with its arrow block fills with white. Keyboard focus fills it
 * from below.
 *
 * States: sending (a running dot and "Sending…", not clickable, so a
 * message can't go twice), sent (a tick). Disabled while the form can't be
 * sent.
 */
export function SubmitButton({ state, disabled = false }: SubmitButtonProps) {
  const fillRef = useRef<HTMLSpanElement>(null)
  const busy = state !== 'idle'

  const pour = (side: Side) => {
    const fill = fillRef.current
    if (!fill || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.fromTo(fill, OFFSETS[side], { xPercent: 0, yPercent: 0, duration: 0.55, ease: 'power3.out', overwrite: true })
  }
  const drain = (side: Side) => {
    const fill = fillRef.current
    if (!fill) return
    gsap.to(fill, { ...OFFSETS[side], duration: 0.45, ease: 'power3.inOut', overwrite: true })
  }

  const label = state === 'submitting' ? 'Sending…' : state === 'success' ? 'Sent' : 'Send message'

  return (
    <button
      type="submit"
      className={styles.button}
      data-state={state}
      disabled={disabled || busy}
      aria-disabled={disabled || busy || undefined}
      aria-busy={state === 'submitting' || undefined}
      onPointerEnter={(event) => event.pointerType === 'mouse' && pour(nearestSide(event))}
      onPointerLeave={(event) => event.pointerType === 'mouse' && drain(nearestSide(event))}
      onFocus={(event) => event.currentTarget.matches(':focus-visible') && pour('bottom')}
      onBlur={() => drain('bottom')}
    >
      <span ref={fillRef} className={styles.fill} aria-hidden="true" />
      <span className={styles.icon} aria-hidden="true">
        {state === 'submitting' ? (
          <span className={styles.spinner} />
        ) : state === 'success' ? (
          <svg viewBox="0 0 24 24">
            <path d="M5 12.5 10 17.5 19 7" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24">
            <path d="M5 12h13M13 6l6 6-6 6" />
          </svg>
        )}
      </span>
      <span className={styles.label}>{label}</span>
    </button>
  )
}
