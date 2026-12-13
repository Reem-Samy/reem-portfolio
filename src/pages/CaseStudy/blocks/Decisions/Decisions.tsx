import { gsap } from 'gsap'
import { useRef } from 'react'
import type { DecisionItem } from '../../../../data/caseStudies/types'
import { padIndex } from '../../../ProjectDetails/projectFormat'
import { MOTION_QUERY, useMotion } from '../../motion'
import styles from './Decisions.module.css'

interface DecisionsProps {
  items: DecisionItem[]
}

export function Decisions({ items }: DecisionsProps) {
  const ref = useRef<HTMLDivElement>(null)

  useMotion(ref, (mm, root) => {
    mm.add(MOTION_QUERY, () => {
      gsap.utils.toArray<HTMLElement>('[data-decision="row"]', root).forEach((row) => {
        gsap
          .timeline({ scrollTrigger: { trigger: row, start: 'top 85%', end: 'top 50%', scrub: true } })
          .fromTo(row.querySelector('[data-decision="rule"]'), { scaleX: 0 }, { scaleX: 1, ease: 'power2.inOut' })
          .fromTo(row.querySelector('[data-decision="index"]'), { yPercent: 100 }, { yPercent: 0, ease: 'power3.out' }, 0.1)
          .fromTo(
            row.querySelectorAll('[data-decision="text"]'),
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, stagger: 0.1, ease: 'power3.out' },
            0.2,
          )
      })
    })
  })

  return (
    <div ref={ref} className="container">
      <ol className={styles.list}>
        {items.map((item, index) => (
          <li key={item.title} className={styles.row} data-decision="row">
            <span className={styles.rule} data-decision="rule" aria-hidden="true" />
            <span className={styles.indexMask}>
              <span className={styles.index} data-decision="index">
                {padIndex(index + 1)}
              </span>
            </span>
            <h3 className={styles.title} data-decision="text">
              {item.title}
            </h3>
            <div className={styles.columns}>
              <p className={styles.decision} data-decision="text">
                <span className={styles.label}>Decision</span>
                {item.decision}
              </p>
              <p className={styles.reason} data-decision="text">
                <span className={styles.label}>Why</span>
                {item.reason}
              </p>
              {item.tradeoff && (
                <p className={styles.tradeoff} data-decision="text">
                  <span className={styles.label}>Trade-off</span>
                  {item.tradeoff}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
