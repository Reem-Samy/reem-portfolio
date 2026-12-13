import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, type PointerEvent } from 'react'
import type { SectionHeading, ShowcaseImage } from '../../../../data/showcase/types'
import { PhoneFrame } from '../DeviceFrames/DeviceFrames'
import { ShowcaseImg } from '../ShowcaseImg/ShowcaseImg'
import { ShowcaseSection } from '../ShowcaseSection/ShowcaseSection'
import styles from './PhoneLineup.module.css'

gsap.registerPlugin(ScrollTrigger)

interface PhoneLineupProps {
  id: string
  heading: SectionHeading
  screens: ShowcaseImage[]
}

const ENTRANCES = [
  { xPercent: -140, yPercent: 50, rotate: -22 },
  { xPercent: -30, yPercent: -90, rotate: 10 },
  { xPercent: 0, yPercent: 70, rotate: 0, scale: 0.7 },
  { xPercent: 30, yPercent: -90, rotate: -10 },
  { xPercent: 140, yPercent: 50, rotate: 22 },
]

export function PhoneLineup({ id, heading, screens }: PhoneLineupProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const tiltRef = useRef<{ x: gsap.QuickToFunc; y: gsap.QuickToFunc } | null>(null)
  const center = Math.floor(screens.length / 2)

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const phones = gsap.utils.toArray<HTMLElement>('[data-phone]', stage)
    const group = stage.querySelector<HTMLElement>('[data-phones]')
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      phones.forEach((phone, index) => {
        const from = ENTRANCES[(index - center + 2 + ENTRANCES.length) % ENTRANCES.length]
        gsap.fromTo(
          phone,
          { ...from, autoAlpha: 0 },
          {
            xPercent: 0,
            yPercent: 0,
            rotate: 0,
            scale: 1,
            autoAlpha: 1,
            ease: 'power3.out',
            scrollTrigger: { trigger: stage, start: 'top 95%', end: 'center 55%', scrub: 0.9 },
          },
        )
      })
      if (group) {
        tiltRef.current = {
          x: gsap.quickTo(group, 'rotateY', { duration: 0.9, ease: 'power3.out' }),
          y: gsap.quickTo(group, 'rotateX', { duration: 0.9, ease: 'power3.out' }),
        }
      }
      return () => {
        tiltRef.current = null
      }
    })
    return () => mm.revert()
  }, [center, screens.length])

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || !tiltRef.current) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const px = (event.clientX - bounds.left) / bounds.width - 0.5
    const py = (event.clientY - bounds.top) / bounds.height - 0.5
    tiltRef.current.x(px * 10)
    tiltRef.current.y(py * -8)
  }

  const handlePointerLeave = () => {
    tiltRef.current?.x(0)
    tiltRef.current?.y(0)
  }

  return (
    <ShowcaseSection id={id} heading={heading} bleed>
      <div
        ref={stageRef}
        className={styles.stage}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <ul className={styles.row} data-phones>
          {screens.map((screen, index) => {
            const offset = index - center
            return (
              <li
                key={screen.src}
                className={styles.slot}
                data-phone
                data-offset={Math.abs(offset)}
                style={{ zIndex: 10 - Math.abs(offset) }}
              >
                {screen.device ? (
                  <ShowcaseImg image={screen} className={styles.device} sizes="(max-width: 768px) 40vw, 19vw" />
                ) : (
                  <PhoneFrame>
                    <ShowcaseImg image={screen} sizes="(max-width: 768px) 40vw, 18vw" />
                  </PhoneFrame>
                )}
                <p className={styles.caption}>{screen.caption}</p>
              </li>
            )
          })}
        </ul>
      </div>
    </ShowcaseSection>
  )
}
