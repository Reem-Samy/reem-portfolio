import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef } from 'react'
import type { SectionHeading, ShowcaseImage } from '../../../../data/showcase/types'
import { BrowserFrame } from '../DeviceFrames/DeviceFrames'
import { ShowcaseImg } from '../ShowcaseImg/ShowcaseImg'
import { ShowcaseSection } from '../ShowcaseSection/ShowcaseSection'
import styles from './ScreenDeck.module.css'

gsap.registerPlugin(ScrollTrigger)

interface ScreenDeckProps {
  id: string
  heading: SectionHeading
  screens: ShowcaseImage[]
  address: string
}

export function ScreenDeck({ id, heading, screens, address }: ScreenDeckProps) {
  const stageRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const cards = gsap.utils.toArray<HTMLElement>('[data-deck="card"]', stage)
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', () => {
      stage.dataset.mode = 'pinned'
      const middle = (cards.length - 1) / 2
      const timeline = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: () => `+=${window.innerHeight * 1.5}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      })
      cards.forEach((card, index) => {
        timeline.fromTo(
          card,
          {
            x: () => stage.clientWidth / 2 - (card.offsetLeft + card.offsetWidth / 2),
            y: () => stage.clientHeight / 2 - (card.offsetTop + card.offsetHeight / 2) + (index - middle) * 14,
            rotate: (index - middle) * 5,
            scale: 0.84,
          },
          { x: 0, y: 0, rotate: 0, scale: 1, duration: 1 },
          index * 0.08,
        )
      })
      timeline.to({}, { duration: 0.35 })
      return () => {
        delete stage.dataset.mode
      }
    })
    return () => mm.revert()
  }, [screens.length])

  return (
    <ShowcaseSection id={id} heading={heading} tone="deep" bleed>
      <div ref={stageRef} className={styles.stage} data-count={screens.length}>
        <ul className={styles.grid}>
          {screens.map((screen, index) => (
            <li
              key={screen.src}
              className={styles.card}
              data-deck="card"
              style={{ zIndex: screens.length - index }}
            >
              <BrowserFrame address={address}>
                <ShowcaseImg image={screen} className={styles.image} sizes="(max-width: 1023px) 92vw, 45vw" />
              </BrowserFrame>
              <p className={styles.caption} data-reveal="fade">
                <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
                {screen.caption}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </ShowcaseSection>
  )
}
