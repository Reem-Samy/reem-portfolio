import { gsap } from 'gsap'
import { useRef } from 'react'
import type { ScaleItem } from '../../../../data/caseStudies/types'
import { padIndex } from '../../../ProjectDetails/projectFormat'
import { MOTION_QUERY, useMotion } from '../../motion'
import styles from './Scale.module.css'

interface ScaleProps {
  items: ScaleItem[]
}

export function Scale({ items }: ScaleProps) {
  const ref = useRef<HTMLDivElement>(null)

  useMotion(ref, (mm, root) => {
    mm.add(`${MOTION_QUERY} and (min-width: 768px)`, () => {
      const timeline = gsap.timeline({
        scrollTrigger: { trigger: root, start: 'top 80%', end: 'bottom 70%', scrub: true },
      })
      timeline.fromTo('[data-scale="ruler"]', { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: 1 }, 0)
      gsap.utils.toArray<HTMLElement>('[data-scale="item"]', root).forEach((item, index, list) => {
        timeline.fromTo(
          item,
          { scale: 0.35, autoAlpha: 0, transformOrigin: '50% 100%' },
          { scale: 1, autoAlpha: 1, ease: 'back.out(1.4)', duration: 0.35 },
          (index / list.length) * 0.75,
        )
      })
    })
  })

  return (
    <div ref={ref} className="container">
      <ol className={styles.ladder}>
        {items.map((item, index) => (
          <li key={item.label} className={styles.item} style={{ flexGrow: 1 + index * 0.55 }} data-scale="item">
            <figure className={styles.figure}>
              <img
                src={item.image.src}
                srcSet={item.image.srcSet}
                sizes="(max-width: 767px) 100vw, 30vw"
                width={item.image.width}
                height={item.image.height}
                alt={item.image.alt}
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            </figure>
            <span className={styles.index}>{padIndex(index + 1)}</span>
            <strong className={styles.label}>{item.label}</strong>
            <span className={styles.note}>{item.note}</span>
          </li>
        ))}
      </ol>
      <span className={styles.ruler} data-scale="ruler" aria-hidden="true">
        <span>Small</span>
        <span>Large</span>
      </span>
    </div>
  )
}
