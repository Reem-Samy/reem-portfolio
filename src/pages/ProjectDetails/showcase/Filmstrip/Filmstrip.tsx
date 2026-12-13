import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef } from 'react'
import type { SectionHeading, ShowcaseImage } from '../../../../data/showcase/types'
import { ShowcaseImg } from '../ShowcaseImg/ShowcaseImg'
import { ShowcaseSection } from '../ShowcaseSection/ShowcaseSection'
import styles from './Filmstrip.module.css'

gsap.registerPlugin(ScrollTrigger)

interface FilmstripProps {
  id: string
  heading: SectionHeading
  images: ShowcaseImage[]
  surface: 'dark' | 'paper'
}

export function Filmstrip({ id, heading, images, surface }: FilmstripProps) {
  const stageRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const track = stage.querySelector<HTMLElement>('[data-film="track"]')
    if (!track) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', () => {
      stage.dataset.mode = 'pinned'
      const distance = () => Math.max(0, track.scrollWidth - stage.clientWidth)
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      })
      const items = gsap.utils.toArray<HTMLElement>('[data-film="item"] img', stage)
      items.forEach((img) => {
        gsap.fromTo(
          img,
          { scale: 1.18 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: img.parentElement,
              containerAnimation: tween,
              start: 'left right',
              end: 'center center',
              scrub: true,
            },
          },
        )
      })
      return () => {
        delete stage.dataset.mode
      }
    })
    return () => mm.revert()
  }, [images.length])

  return (
    <ShowcaseSection id={id} heading={heading} tone={surface === 'paper' ? 'paper' : 'deep'} bleed>
      <div ref={stageRef} className={styles.stage}>
        <ul className={styles.track} data-film="track" data-lenis-prevent-touch>
          {images.map((image, index) => (
            <li key={image.src} className={styles.item} data-film="item">
              <figure className={styles.figure}>
                <div className={styles.frame} style={{ aspectRatio: `${image.width} / ${image.height}` }}>
                  <ShowcaseImg image={image} sizes="(max-width: 1023px) 80vw, 46vw" />
                </div>
                <figcaption className={styles.caption}>
                  <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
                  {image.caption}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </ShowcaseSection>
  )
}
