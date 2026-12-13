import { gsap } from 'gsap'
import { useRef } from 'react'
import type { Wireframe } from '../../../../data/caseStudies/types'
import { padIndex } from '../../../ProjectDetails/projectFormat'
import { MOTION_QUERY, useMotion } from '../../motion'
import { WireSvg } from '../WireSvg/WireSvg'
import styles from './Wireframes.module.css'

interface WireframesProps {
  frames: Wireframe[]
}

export function Wireframes({ frames }: WireframesProps) {
  const ref = useRef<HTMLDivElement>(null)

  useMotion(
    ref,
    (mm, root) => {
      mm.add(MOTION_QUERY, () => {
        gsap.utils.toArray<HTMLElement>('[data-frame]', root).forEach((frame, index) => {
          const parts = frame.querySelectorAll('[data-wire]')
          gsap
            .timeline({
              scrollTrigger: { trigger: frame, start: 'top 85%', end: 'bottom 60%', scrub: 0.4 },
            })
            .fromTo(frame, { y: 60 + index * 30, rotate: index % 2 ? 2 : -2 }, { y: 0, rotate: 0, ease: 'power2.out', duration: 1 }, 0)
            .fromTo(parts, { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.6 / parts.length, duration: 0.5, ease: 'none' }, 0.1)
            .fromTo(parts, { fillOpacity: 0 }, { fillOpacity: 1, stagger: 0.4 / parts.length, duration: 0.3 }, 0.55)
        })
      })
    },
    [frames.length],
  )

  return (
    <div ref={ref} className="container">
      <ul className={styles.row} data-count={frames.length}>
        {frames.map((frame, index) => (
          <li key={frame.name} className={styles.item} data-device={frame.device} style={{ flexGrow: frame.ratio }} data-frame>
            <div className={styles.device} data-device={frame.device}>
              <span className={styles.chrome} aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <WireSvg frame={frame} className={styles.svg} />
            </div>
            <p className={styles.caption}>
              <span className={styles.index}>{padIndex(index + 1)}</span>
              {frame.name}
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}
