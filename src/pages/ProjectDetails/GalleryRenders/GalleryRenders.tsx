import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { MediaElement } from '../MediaElement/MediaElement'
import type { GalleryLayoutProps } from '../ProjectGallery/ProjectGallery'
import styles from './GalleryRenders.module.css'

gsap.registerPlugin(ScrollTrigger)

export function GalleryRenders({ items, onOpen }: GalleryLayoutProps) {
  const rootRef = useRef<HTMLUListElement>(null)
  const [ratios, setRatios] = useState<Record<number, number>>({})

  const handleRatio = useCallback((index: number, ratio: number) => {
    setRatios((current) => (current[index] && Math.abs(current[index] - ratio) < 0.01 ? current : { ...current, [index]: ratio }))
  }, [])

  useEffect(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(frame)
  }, [ratios])

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('[data-render]', root).forEach((render) => {
        const panel = render.querySelector('[data-render-window]')
        const media = render.querySelector('img, video')
        gsap.fromTo(
          panel,
          { clipPath: 'inset(9% 7% 9% 7%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: { trigger: render, start: 'top 95%', end: 'top 30%', scrub: true },
          },
        )
        gsap.fromTo(
          media,
          { scale: 1.2 },
          { scale: 1, ease: 'none', scrollTrigger: { trigger: render, start: 'top bottom', end: 'bottom 40%', scrub: true } },
        )
      })
    })
    return () => mm.revert()
  }, [items.length])

  return (
    <ul ref={rootRef} className={styles.renders}>
      {items.map((item, index) => {
        const ratio = ratios[index] ?? (item.media.width && item.media.height ? item.media.width / item.media.height : null)
        return (
          <li
            key={item.media.src}
            className={styles.render}
            data-render
            data-shape={ratio !== null && ratio < 1 ? 'portrait' : 'landscape'}
            style={ratio ? ({ '--ratio': ratio } as CSSProperties) : undefined}
          >
            <button
              type="button"
              className={styles.frame}
              data-cursor="view"
              aria-label={`Open ${item.label}: ${item.media.alt}`}
              onClick={() => onOpen(index)}
            >
              <span className={styles.window} data-render-window>
                <MediaElement
                  media={item.media}
                  className={styles.media}
                  onRatio={(value) => handleRatio(index, value)}
                />
                <span className={styles.marks} aria-hidden="true" />
              </span>
            </button>
            <p className={`container ${styles.caption}`}>
              <span className={styles.captionIndex}>{item.label}</span>
              {item.media.caption && <span>{item.media.caption}</span>}
            </p>
          </li>
        )
      })}
    </ul>
  )
}
