import { gsap } from 'gsap'
import { useRef, type CSSProperties } from 'react'
import type { ShowcaseImage } from '../../../../data/showcase/types'
import { MOTION_QUERY, useMotion } from '../../motion'
import styles from './Moodboard.module.css'

interface MoodboardProps {
  images: ShowcaseImage[]
  words: string[]
  colors: string[]
}

const SPEEDS = [5, -3, 6, -4, 4, -5]

export function Moodboard({ images, words, colors }: MoodboardProps) {
  const ref = useRef<HTMLDivElement>(null)

  useMotion(ref, (mm, root) => {
    mm.add(MOTION_QUERY, () => {
      gsap.utils.toArray<HTMLElement>('[data-mood]', root).forEach((tile, index) => {
        gsap.fromTo(
          tile,
          { yPercent: SPEEDS[index % SPEEDS.length] },
          {
            yPercent: -SPEEDS[index % SPEEDS.length],
            ease: 'none',
            scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
      })
      gsap.utils.toArray<HTMLElement>('[data-mood-image]', root).forEach((figure) => {
        gsap.fromTo(
          figure,
          { clipPath: 'inset(100% 0% 0% 0% round 1.25rem)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 1.25rem)',
            ease: 'power2.out',
            scrollTrigger: { trigger: figure, start: 'top 92%', end: 'top 55%', scrub: true },
          },
        )
      })
      gsap.fromTo(
        root.querySelectorAll('[data-mood-word]'),
        { autoAlpha: 0, scale: 0.7, rotate: -8 },
        {
          autoAlpha: 1,
          scale: 1,
          rotate: 0,
          stagger: 0.1,
          ease: 'back.out(1.8)',
          scrollTrigger: { trigger: root, start: 'top 70%', end: 'center 50%', scrub: true },
        },
      )
    })
  })

  return (
    <div ref={ref} className="container">
      <div className={styles.head}>
        <ul className={styles.words}>
          {words.map((word) => (
            <li key={word} className={styles.word} data-mood-word>
              {word}
            </li>
          ))}
        </ul>
        <ul className={styles.colors} aria-label="Colour notes">
          {colors.map((color) => (
            <li key={color} className={styles.color} style={{ '--chip': color } as CSSProperties} data-mood-word>
              <span className="visually-hidden">{color}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.board}>
        {images.map((image) => (
          <figure key={image.src} className={styles.image} data-mood data-mood-image>
            <img
              src={image.src}
              srcSet={image.srcSet}
              sizes="(max-width: 767px) 100vw, 33vw"
              width={image.width}
              height={image.height}
              alt={image.alt}
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </figure>
        ))}
      </div>
    </div>
  )
}
