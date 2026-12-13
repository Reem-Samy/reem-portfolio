import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef } from 'react'
import type { SectionHeading, StoryPanel } from '../../../../data/showcase/types'
import { ShowcaseImg } from '../ShowcaseImg/ShowcaseImg'
import { ShowcaseSection } from '../ShowcaseSection/ShowcaseSection'
import styles from './Storyboard.module.css'

gsap.registerPlugin(ScrollTrigger)

interface StoryboardProps {
  id: string
  heading: SectionHeading
  panels: StoryPanel[]
}

export function Storyboard({ id, heading, panels }: StoryboardProps) {
  const listRef = useRef<HTMLOListElement>(null)

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('[data-story="scene"]', list).forEach((scene) => {
        const frame = scene.querySelector('[data-story="frame"]')
        const image = scene.querySelector('[data-story="image"] img')
        const words = scene.querySelectorAll('[data-story="word"]')
        const trigger = { trigger: scene, start: 'top 85%', end: 'center 45%', scrub: 0.6 }
        if (frame) gsap.fromTo(frame, { clipPath: 'inset(18% 12% 18% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: trigger })
        if (image) {
          gsap.fromTo(
            image,
            { scale: 1.3, yPercent: -6 },
            { scale: 1.05, yPercent: 6, ease: 'none', scrollTrigger: { trigger: scene, start: 'top bottom', end: 'bottom top', scrub: true } },
          )
        }
        if (words.length > 0) {
          gsap.fromTo(words, { opacity: 0.14 }, { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { ...trigger, start: 'top 70%', end: 'bottom 55%' } })
        }
      })
    })
    return () => mm.revert()
  }, [panels.length])

  return (
    <ShowcaseSection id={id} heading={heading}>
      <ol ref={listRef} className={styles.list}>
        {panels.map((panel, index) => (
          <li key={panel.image.src} className={styles.scene} data-story="scene">
            <figure className={styles.figure}>
              <div className={styles.frame} data-story="frame">
                <span className={styles.perforation} data-side="top" aria-hidden="true" />
                <div className={styles.window} data-story="image">
                  <ShowcaseImg image={panel.image} sizes="(max-width: 1023px) 92vw, 56vw" />
                </div>
                <span className={styles.perforation} data-side="bottom" aria-hidden="true" />
              </div>
              <figcaption>
                <span className={styles.sceneLabel}>Scene {String(index + 1).padStart(2, '0')}</span>
              </figcaption>
            </figure>
            <p className={styles.text}>
              {panel.text.split(' ').map((word, wordIndex) => (
                <span key={`${word}-${wordIndex}`} data-story="word">
                  {word}{' '}
                </span>
              ))}
            </p>
          </li>
        ))}
      </ol>
    </ShowcaseSection>
  )
}
