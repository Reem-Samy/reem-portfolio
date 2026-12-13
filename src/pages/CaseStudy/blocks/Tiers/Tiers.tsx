import { gsap } from 'gsap'
import { useRef, type CSSProperties } from 'react'
import type { Tier } from '../../../../data/caseStudies/types'
import { padIndex } from '../../../ProjectDetails/projectFormat'
import { MOTION_QUERY, useMotion } from '../../motion'
import styles from './Tiers.module.css'

interface TiersProps {
  tiers: Tier[]
}

export function Tiers({ tiers }: TiersProps) {
  const ref = useRef<HTMLDivElement>(null)

  useMotion(ref, (mm, root) => {
    mm.add(MOTION_QUERY, () => {
      gsap.utils.toArray<HTMLElement>('[data-tier="band"]', root).forEach((band) => {
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: band, start: 'top 88%', end: 'top 50%', scrub: true },
        })
        timeline
          .fromTo(band, { clipPath: 'inset(0% 50% 0% 50% round 1.5rem)' }, { clipPath: 'inset(0% 0% 0% 0% round 1.5rem)', ease: 'power2.out' })
          .fromTo(band.querySelectorAll('[data-tier="chip"]'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, stagger: 0.08 }, 0.4)
      })
    })
  })

  return (
    <div ref={ref} className="container">
      <ol className={styles.stack}>
        {tiers.map((tier, index) => (
          <li
            key={tier.label}
            className={styles.band}
            data-tier="band"
            style={{ '--width': `${62 + (38 * index) / Math.max(1, tiers.length - 1)}%`, '--depth': index } as CSSProperties}
          >
            <span className={styles.index}>{padIndex(index + 1)}</span>
            <div className={styles.copy}>
              <h3 className={styles.label}>{tier.label}</h3>
              <p className={styles.detail}>{tier.detail}</p>
            </div>
            <ul className={styles.chips}>
              {tier.items.map((item) => (
                <li key={item} className={styles.chip} data-tier="chip">
                  {item}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  )
}
