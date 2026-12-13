import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef } from 'react'
import { MediaElement } from '../MediaElement/MediaElement'
import type { GalleryLayoutProps } from '../ProjectGallery/ProjectGallery'
import styles from './GalleryPlates.module.css'

gsap.registerPlugin(ScrollTrigger)

export function GalleryPlates({ items, onOpen }: GalleryLayoutProps) {
  const rootRef = useRef<HTMLUListElement>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('[data-plate]', root).forEach((plate, index) => {
        const panel = plate.querySelector('[data-plate-window]')
        const media = plate.querySelector('img, video')
        gsap.fromTo(
          panel,
          { clipPath: 'inset(0% 0% 100% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'power3.out',
            scrollTrigger: { trigger: plate, start: 'top 88%', end: 'top 45%', scrub: true },
          },
        )
        gsap.fromTo(
          media,
          { scale: 1.14 },
          { scale: 1, ease: 'none', scrollTrigger: { trigger: plate, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
        if (index % 2 === 1) {
          gsap.fromTo(
            plate,
            { yPercent: 10 },
            {
              yPercent: -6,
              ease: 'none',
              scrollTrigger: { trigger: plate, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          )
        }
      })
    })
    return () => mm.revert()
  }, [items.length])

  return (
    <ul ref={rootRef} className={`container ${styles.plates}`} data-count={items.length}>
      {items.map((item, index) => (
        <li key={item.media.src} className={styles.plate} data-plate>
          <button
            type="button"
            className={styles.frame}
            data-cursor="view"
            aria-label={`Open ${item.label}: ${item.media.alt}`}
            onClick={() => onOpen(index)}
          >
            <span className={styles.window} data-plate-window>
              <MediaElement media={item.media} className={styles.media} />
            </span>
          </button>
          <p className={styles.caption}>
            <span className={styles.captionIndex}>{item.label}</span>
            {item.media.caption && <span>{item.media.caption}</span>}
          </p>
        </li>
      ))}
    </ul>
  )
}
