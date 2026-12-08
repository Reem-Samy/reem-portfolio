import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import styles from './CtaSweep.module.css'

gsap.registerPlugin(ScrollTrigger)

interface CtaSweepProps {
  children: ReactNode
}

export function CtaSweep({ children }: CtaSweepProps) {
  const pinRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const pin = pinRef.current
    const panel = pin?.firstElementChild
    if (!pin || !panel) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        panel,
        { x: 0, xPercent: 106, rotate: -6, scale: 1.12 },
        {
          x: 0,
          xPercent: 0,
          rotate: 0,
          scale: 1,
          ease: 'power1.out',
          scrollTrigger: {
            trigger: pin,
            start: 'top top',
            end: () => `+=${window.innerHeight}`,
            pin: true,
            scrub: true,
          },
        },
      )
    })
    return () => mm.revert()
  }, [])

  return (
    <div className={styles.holder}>
      <div ref={pinRef} className={styles.pin}>
        {children}
      </div>
    </div>
  )
}
