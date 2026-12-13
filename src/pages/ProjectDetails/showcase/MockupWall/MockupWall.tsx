import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, type CSSProperties, type PointerEvent } from 'react'
import type { SectionHeading, ShowcaseImage } from '../../../../data/showcase/types'
import { ShowcaseImg } from '../ShowcaseImg/ShowcaseImg'
import { ShowcaseSection } from '../ShowcaseSection/ShowcaseSection'
import styles from './MockupWall.module.css'

gsap.registerPlugin(ScrollTrigger)

interface MockupWallProps {
  id: string
  heading: SectionHeading
  images: ShowcaseImage[]
}

const COLUMNS = 3
const DRIFT = [70, -50, 90]

export function MockupWall({ id, heading, images }: MockupWallProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const tiltRef = useRef<{ x: gsap.QuickToFunc; y: gsap.QuickToFunc } | null>(null)

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const wall = stage.querySelector<HTMLElement>('[data-wall]')
    const cards = gsap.utils.toArray<HTMLElement>('[data-card]', stage)
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      cards.forEach((card, index) => {
        const shot = card.querySelector('[data-shot]')
        const img = card.querySelector('img')
        const order = (index % COLUMNS) + Math.floor(index / COLUMNS)
        const timeline = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 92%' } })
        if (shot) {
          timeline.fromTo(
            shot,
            { clipPath: 'inset(100% 0% 0% 0% round 1.25rem)' },
            { clipPath: 'inset(0% 0% 0% 0% round 1.25rem)', duration: 1.2, ease: 'expo.inOut', delay: order * 0.06 },
            0,
          )
        }
        if (img) timeline.fromTo(img, { scale: 1.25, yPercent: 8 }, { scale: 1, yPercent: 0, duration: 1.6, ease: 'expo.out', delay: order * 0.06 }, 0.15)
      })
    })
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      if (wall) {
        gsap.fromTo(
          wall,
          { rotateX: 24, scale: 0.9, yPercent: 4 },
          { rotateX: 0, scale: 1, yPercent: 0, ease: 'none', scrollTrigger: { trigger: stage, start: 'top bottom', end: 'top 20%', scrub: true } },
        )
        tiltRef.current = {
          x: gsap.quickTo(wall, 'rotateY', { duration: 1, ease: 'power3.out' }),
          y: gsap.quickTo(wall, 'rotateX', { duration: 1, ease: 'power3.out' }),
        }
      }
      gsap.utils.toArray<HTMLElement>('[data-column]', stage).forEach((column, index) => {
        const drift = DRIFT[index % DRIFT.length]
        gsap.fromTo(
          column,
          { y: drift },
          { y: -drift, ease: 'none', scrollTrigger: { trigger: stage, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
      })
      return () => {
        tiltRef.current = null
      }
    })
    return () => mm.revert()
  }, [images.length])

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || !tiltRef.current) return
    const bounds = event.currentTarget.getBoundingClientRect()
    tiltRef.current.x(((event.clientX - bounds.left) / bounds.width - 0.5) * 6)
    tiltRef.current.y(((event.clientY - bounds.top) / bounds.height - 0.5) * -5)
  }

  const handlePointerLeave = () => {
    tiltRef.current?.x(0)
    tiltRef.current?.y(0)
  }

  const columns = Array.from({ length: COLUMNS }, (_, column) =>
    images.map((image, index) => ({ image, index })).filter(({ index }) => index % COLUMNS === column),
  )

  return (
    <ShowcaseSection id={id} heading={heading} bleed>
      <div
        ref={stageRef}
        className={styles.stage}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <div className={styles.wall} data-wall>
          {columns.map((items, column) => (
            <ul key={column} className={styles.column} data-column>
              {items.map(({ image, index }) => (
                <li
                  key={image.src}
                  className={styles.card}
                  data-card
                  style={{ '--ratio': image.width / image.height, '--order': index } as CSSProperties}
                >
                  <figure className={styles.figure}>
                    <div className={styles.shot} data-shot>
                      <ShowcaseImg image={image} sizes="(max-width: 767px) 70vw, 28vw" />
                    </div>
                    <figcaption className={styles.caption}>
                      <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
                      {image.caption}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </ShowcaseSection>
  )
}
