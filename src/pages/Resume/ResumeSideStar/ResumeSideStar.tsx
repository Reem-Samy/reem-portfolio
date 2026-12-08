import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef } from 'react'
import { BrandAsterisk } from '../../../components/BrandAsterisk/BrandAsterisk'
import styles from './ResumeSideStar.module.css'

gsap.registerPlugin(ScrollTrigger)

export function ResumeSideStar() {
  const trackRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        track.querySelector('[data-side-star]'),
        { y: () => -window.innerHeight * 0.12, rotate: -20 },
        {
          y: () => window.innerHeight * 0.42,
          rotate: 250,
          ease: 'none',
          scrollTrigger: {
            trigger: track,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      )
    })
    return () => mm.revert()
  }, [])

  return (
    <div ref={trackRef} className={styles.track} aria-hidden="true">
      <div className={styles.sticky}>
        <span className={styles.star} data-side-star>
          <BrandAsterisk />
        </span>
      </div>
    </div>
  )
}
