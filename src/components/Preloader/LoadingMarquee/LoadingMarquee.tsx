import { gsap } from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import styles from './LoadingMarquee.module.css'

interface LoadingMarqueeProps {
  /** Direction the words travel in. */
  direction: 'left' | 'right'
  /** Word repeated along the row. */
  word?: string
  /** Travel speed in CSS pixels per second. */
  speed?: number
}

/**
 * Words per half of the track. Each half must be at least as wide as the
 * widest supported viewport (one word is ~215px at the largest size, so 20
 * covers 4K screens).
 */
const WORDS_PER_HALF = 20

/**
 * A single row of a repeated word that scrolls endlessly.
 *
 * The track holds two identical halves. Moving it by exactly half its width
 * (-50% ↔ 0%) and repeating lands on a frame identical to the start, so the
 * loop has no visible jump. Spacing is padding inside each word (not `gap`),
 * which keeps both halves exactly equal.
 *
 * With `prefers-reduced-motion` the row stays still.
 */
export function LoadingMarquee({ direction, word = 'Loading', speed = 60 }: LoadingMarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    const ctx = gsap.context(() => {
      const halfWidth = track.scrollWidth / 2
      const [from, to] = direction === 'left' ? [0, -50] : [-50, 0]

      gsap.fromTo(
        track,
        { xPercent: from },
        { xPercent: to, duration: halfWidth / speed, ease: 'none', repeat: -1 },
      )
    })

    return () => ctx.revert()
  }, [direction, speed])

  return (
    <div className={styles.marquee} aria-hidden="true">
      <div ref={trackRef} className={styles.track}>
        {Array.from({ length: WORDS_PER_HALF * 2 }, (_, index) => (
          <span key={index} className={styles.word}>
            {word}
          </span>
        ))}
      </div>
    </div>
  )
}
