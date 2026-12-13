import { gsap } from 'gsap'
import { useRef } from 'react'
import { MOTION_QUERY, useMotion } from '../../motion'
import styles from './Empathy.module.css'

interface EmpathyProps {
  subject: string
  says: string[]
  thinks: string[]
  does: string[]
  feels: string[]
}

const QUADRANTS = [
  { key: 'says', label: 'Says', dx: -1, dy: -1 },
  { key: 'thinks', label: 'Thinks', dx: 1, dy: -1 },
  { key: 'does', label: 'Does', dx: -1, dy: 1 },
  { key: 'feels', label: 'Feels', dx: 1, dy: 1 },
] as const

export function Empathy(props: EmpathyProps) {
  const ref = useRef<HTMLDivElement>(null)

  useMotion(ref, (mm, root) => {
    mm.add(MOTION_QUERY, () => {
      const timeline = gsap.timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: { trigger: root, start: 'top 80%', end: 'center 45%', scrub: true },
      })
      timeline.fromTo('[data-empathy="core"]', { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1 })
      QUADRANTS.forEach((quadrant) => {
        timeline.fromTo(
          `[data-empathy="${quadrant.key}"]`,
          { xPercent: -quadrant.dx * 30, yPercent: -quadrant.dy * 30, autoAlpha: 0, scale: 0.85 },
          { xPercent: 0, yPercent: 0, autoAlpha: 1, scale: 1 },
          0.2,
        )
      })
      timeline.fromTo('[data-empathy="note"]', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, stagger: 0.04 }, 0.6)
    })
  })

  return (
    <div ref={ref} className="container">
      <div className={styles.map}>
        {QUADRANTS.map((quadrant) => (
          <section key={quadrant.key} className={styles.quadrant} data-empathy={quadrant.key} data-corner={quadrant.key}>
            <h3 className={styles.label}>{quadrant.label}</h3>
            <ul className={styles.notes}>
              {props[quadrant.key].map((item) => (
                <li key={item} className={styles.note} data-empathy="note">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
        <div className={styles.core} data-empathy="core">
          <span className={styles.coreLabel}>Empathy map</span>
          <span className={styles.coreName}>{props.subject}</span>
        </div>
      </div>
    </div>
  )
}
