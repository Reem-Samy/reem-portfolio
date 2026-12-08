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

const OPEN_LENGTH = 1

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
