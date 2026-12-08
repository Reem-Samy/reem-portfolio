import { gsap } from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import styles from './LoadingMarquee.module.css'

interface LoadingMarqueeProps {
  direction: 'left' | 'right'
  word?: string
  speed?: number
}

const WORDS_PER_HALF = 20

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
