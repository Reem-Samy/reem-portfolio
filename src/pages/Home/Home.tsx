import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef } from 'react'
import { useRootOutletContext } from '../../layouts/RootLayout/rootOutletContext'
import { HomeAbout } from './HomeAbout/HomeAbout'
import { HomeContact } from './HomeContact/HomeContact'
import { HomeIntro } from './HomeIntro/HomeIntro'
import { HomeShowcase } from './HomeShowcase/HomeShowcase'
import { HomeWork } from './HomeWork/HomeWork'

gsap.registerPlugin(ScrollTrigger)

/**
 * Home page, in order:
 * 1. Showcase — full-screen Drift Wall of projects (right after the preloader).
 * 2. Intro — interactive 3D lanyard and the scroll-driven role reveals.
 * 3. Selected Work — featured projects (Supabase) in the curved gallery.
 * 4. About Me — introduction around the glass orb, revealed with the scroll.
 * 5. Closing call to action with the glossy shape, and the site footer.
 * Further sections are added as their designs arrive.
 *
 * Hand-off from 1 to 2 (scroll-driven, reversible): the wall stays pinned
 * while the intro slides up over it; the wall eases back and fades as the
 * intro fades and settles in to its full size. When the intro reaches the
 * top, its own pinned sequence takes over.
 */
export function HomePage() {
  const { isRevealed } = useRootOutletContext()
  const mainRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const main = mainRef.current
    if (!main) return
    const showcase = main.querySelector('[data-home="showcase"]')
    const wall = main.querySelector('[data-showcase="wall"]')
    const introBackdrop = main.querySelector('[data-intro="backdrop"]')
    const introStage = main.querySelector('[data-intro="stage-inner"]')
    const introRoles = main.querySelector('[data-intro="roles"]')
    if (!showcase || !wall || !introBackdrop || !introStage || !introRoles) return

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: showcase,
            start: 'top top',
            end: 'bottom top',
            pin: true,
            pinSpacing: false,
            scrub: true,
            // Set up before the intro's pin further down the page.
            refreshPriority: 1,
          },
        })
        .to(wall, { scale: 0.88, opacity: 0, ease: 'power1.in' }, 0)
        .fromTo([introBackdrop, introRoles], { opacity: 0.3 }, { opacity: 1, ease: 'power2.out' }, 0)
        // Scale only the stage's inner layer, so the element pinned later never carries a transform.
        .fromTo(introStage, { opacity: 0.3, scale: 0.94 }, { opacity: 1, scale: 1, ease: 'power2.out' }, 0)
    })
    ScrollTrigger.sort()

    return () => mm.revert()
  }, [])

  return (
    <main ref={mainRef}>
      <HomeShowcase revealed={isRevealed} />
      <HomeIntro revealed={isRevealed} />
      <HomeWork />
      <HomeAbout />
      <HomeContact />
    </main>
  )
}
