import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useMemo, useRef, type CSSProperties } from 'react'
import type { SectionHeading, ShowcaseImage } from '../../../../data/showcase/types'
import { ShowcaseImg } from '../ShowcaseImg/ShowcaseImg'
import { ShowcaseSection } from '../ShowcaseSection/ShowcaseSection'
import styles from './Mosaic.module.css'

gsap.registerPlugin(ScrollTrigger)

interface MosaicProps {
  id: string
  heading: SectionHeading
  images: ShowcaseImage[]
}

function toRows(images: ShowcaseImage[]) {
  const rows: ShowcaseImage[][] = []
  let index = 0
  while (index < images.length) {
    const remaining = images.length - index
    const size = remaining === 4 || remaining === 2 ? 2 : Math.min(3, remaining)
    rows.push(images.slice(index, index + size))
    index += size
  }
  return rows
}

export function Mosaic({ id, heading, images }: MosaicProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  const rows = useMemo(() => toRows(images), [images])

  useLayoutEffect(() => {
    const grid = gridRef.current
    if (!grid) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('[data-tile]', grid).forEach((tile) => {
        const column = Number(tile.dataset.column ?? 0)
        const frame = tile.querySelector('[data-frame]')
        const img = tile.querySelector('img')
        const reveal = gsap.timeline({ scrollTrigger: { trigger: tile, start: 'top 88%' } })
        if (frame) {
          reveal.fromTo(
            frame,
            { clipPath: 'inset(18% 0% 0% 0% round 1rem)' },
            { clipPath: 'inset(0% 0% 0% 0% round 1rem)', duration: 1.3, ease: 'expo.out', delay: column * 0.08, clearProps: 'clipPath' },
            0,
          )
        }
        if (img) reveal.fromTo(img, { scale: 1.14 }, { scale: 1, duration: 1.6, ease: 'expo.out', delay: column * 0.08 }, 0)
        reveal.fromTo(tile, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, delay: column * 0.08 }, 0)
        gsap.fromTo(
          tile,
          { y: 30 + column * 22 },
          { y: -(10 + column * 14), ease: 'none', scrollTrigger: { trigger: tile, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
      })
    })
    return () => mm.revert()
  }, [images.length])

  return (
    <ShowcaseSection id={id} heading={heading}>
      <div ref={gridRef} className={styles.grid}>
        {rows.map((row) => (
          <ul key={row.map((image) => image.src).join('|')} className={styles.row}>
            {row.map((image, column) => (
              <li
                key={image.src}
                className={styles.tile}
                data-tile
                data-column={column}
                style={{ '--ratio': image.width / image.height } as CSSProperties}
              >
                <figure className={styles.figure}>
                  <div className={styles.frame} data-frame>
                    <ShowcaseImg image={image} sizes="(max-width: 767px) 92vw, (max-width: 1023px) 46vw, 44vw" />
                  </div>
                  {image.caption && <figcaption className={styles.caption}>{image.caption}</figcaption>}
                </figure>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </ShowcaseSection>
  )
}
