import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import styles from './CtaSweep.module.css'

gsap.registerPlugin(ScrollTrigger)

interface CtaSweepProps {
  /** The closing section that sweeps in (the shared ContactCta). */
  children: ReactNode
}

/**
 * Work page outro (reference: weflash.studio/projekte, the dark section
 * after "Noch mehr geflasht."): instead of rising from below, the closing
 * section sweeps in from the right, over the held section before it, tilted
 * slightly (and a little enlarged, so its tilted corners stay off screen)
 * and straightening as it lands; then the page scrolls on as usual.
 *
 * How: the holder is pulled up by a screen's height, so its top meets the
 * top of the screen just as the previous section's end meets the bottom;
 * from there it is pinned for one screen of scrolling while its content
 * slides in. Reduced motion: no pull-up, no pin, the section simply follows.
 */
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
        // Starts a little past the right edge, so its tilted corner doesn't show early.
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
    // The holder keeps the pinned panel's spacer out of the page's own markup.
    <div className={styles.holder}>
      <div ref={pinRef} className={styles.pin}>
        {children}
      </div>
    </div>
  )
}
