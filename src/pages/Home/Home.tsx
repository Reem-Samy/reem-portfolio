import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, useState } from 'react'
import type { DriftWallHandle } from '../../components/DriftWall/DriftWall'
import { useRootOutletContext } from '../../layouts/RootLayout/rootOutletContext'
import { HomeAbout } from './HomeAbout/HomeAbout'
import { ContactCta } from '../../components/ContactCta/ContactCta'
import { HomeIntro } from './HomeIntro/HomeIntro'
import { HomeShowcase } from './HomeShowcase/HomeShowcase'
import { HomeWork } from './HomeWork/HomeWork'

gsap.registerPlugin(ScrollTrigger)

/** Scroll distance (in screen heights) over which the showcase wall's iris opens. */
const OPEN_LENGTH = 1

/**
 * Home page, in order:
 * 1. Showcase — full-screen Drift Wall of projects (right after the preloader).
 * 2. Intro — interactive 3D lanyard and the scroll-driven role reveals.
 * 3. Selected Work — featured projects (Supabase) in the curved gallery.
 * 4. About Me — oversized type with physics discs that land on the letters.
 * 5. The shared closing call to action (Holo Mosaic background); the site footer follows from the layout.
 *
 * Hand-off from 1 to 2 (scroll-driven, reversible): the intro is already in
 * place behind the wall — pinned, with a lead-in before its own sequence.
 * Over the first screen of scrolling a circular iris opens at the centre of
 * the screen and widens until it uncovers all four corners, revealing the
 * lanyard intro through it; the wall around the opening gives way in depth
 * and keeps drifting (see DriftWall). Once fully open the wall is hidden and
 * the intro's own sequence continues. Scrolling back closes it again. Reduced motion: the wall and the
 * intro simply follow each other.
 */
export function HomePage() {
  const { isRevealed } = useRootOutletContext()
  const mainRef = useRef<HTMLElement>(null)
  const wallRef = useRef<DriftWallHandle>(null)
  const [wallParked, setWallParked] = useState(false)

  useLayoutEffect(() => {
    const main = mainRef.current
    if (!main) return
    const showcase = main.querySelector<HTMLElement>('[data-home="showcase"]')
    if (!showcase) return

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      let parked = false
      const iris = { open: 0 }
      gsap
        .timeline({
          scrollTrigger: {
            start: 0,
            end: () => window.innerHeight * OPEN_LENGTH,
            // Lenis already smooths the scroll, so the iris follows it directly.
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              showcase.toggleAttribute('data-opening', self.progress > 0.001)
              const open = self.progress > 0.999
              if (open !== parked) {
                parked = open
                showcase.toggleAttribute('data-parked', open)
                setWallParked(open)
              }
            },
          },
        })
        // The opening's radius follows the scroll (the revealed area grows faster as it widens).
        .fromTo(
          iris,
          { open: 0 },
          { open: 1, ease: 'power1.inOut', onUpdate: () => wallRef.current?.setOpening(iris.open) },
          0,
        )
      return () => {
        wallRef.current?.setOpening(0)
        showcase.removeAttribute('data-opening')
        showcase.removeAttribute('data-parked')
        setWallParked(false)
      }
    })
    ScrollTrigger.sort()

    return () => mm.revert()
  }, [])

  return (
    <main ref={mainRef}>
      <HomeShowcase revealed={isRevealed} parked={wallParked} wallRef={wallRef} />
      <HomeIntro leadIn={OPEN_LENGTH} />
      <HomeWork />
      <HomeAbout />
      <ContactCta />
    </main>
  )
}
