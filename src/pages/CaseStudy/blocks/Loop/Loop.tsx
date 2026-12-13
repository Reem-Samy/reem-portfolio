import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useRef, useState, type CSSProperties } from 'react'
import type { LoopStep } from '../../../../data/caseStudies/types'
import { padIndex } from '../../../ProjectDetails/projectFormat'
import { MOTION_QUERY, useMotion } from '../../motion'
import styles from './Loop.module.css'

interface LoopProps {
  core: string
  steps: LoopStep[]
}

const RADIUS = 46
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function Loop({ core, steps }: LoopProps) {
  const ref = useRef<HTMLDivElement>(null)
  const arcRef = useRef<SVGCircleElement>(null)
  const orbitRef = useRef<HTMLSpanElement>(null)
  const [active, setActive] = useState(0)

  useMotion(
    ref,
    (mm, root) => {
      mm.add(MOTION_QUERY, () => {
        const trigger = ScrollTrigger.create({
          trigger: root,
          start: 'top 70%',
          end: 'bottom 55%',
          scrub: true,
          onUpdate: (self) => {
            const progress = self.progress
            if (arcRef.current) arcRef.current.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - progress))
            if (orbitRef.current) orbitRef.current.style.transform = `rotate(${progress * 360}deg)`
            setActive(Math.min(steps.length - 1, Math.floor(progress * steps.length)))
          },
        })
        return () => trigger.kill()
      })
    },
    [steps.length],
  )

  const step = steps[active]

  return (
    <div ref={ref} className="container">
      <div className={styles.layout}>
        <div className={styles.wheel}>
          <svg className={styles.ring} viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r={RADIUS} className={styles.track} />
            <circle
              ref={arcRef}
              cx="50"
              cy="50"
              r={RADIUS}
              className={styles.arc}
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={0}
            />
          </svg>
          <span ref={orbitRef} className={styles.orbit} aria-hidden="true">
            <span className={styles.orb} />
          </span>
          <div className={styles.core}>
            <span className={styles.coreLabel}>Core loop</span>
            <span className={styles.coreText}>{core}</span>
          </div>
          <ol className={styles.nodes}>
            {steps.map((item, index) => {
              const angle = (index / steps.length) * Math.PI * 2 - Math.PI / 2
              const position = {
                '--x': `${50 + RADIUS * Math.cos(angle)}%`,
                '--y': `${50 + RADIUS * Math.sin(angle)}%`,
              } as CSSProperties
              return (
                <li key={item.title} style={position} className={styles.nodeItem}>
                  <button
                    type="button"
                    className={styles.node}
                    aria-pressed={index === active}
                    onClick={() => setActive(index)}
                  >
                    <span className={styles.nodeIndex}>{padIndex(index + 1)}</span>
                    <span className={styles.nodeTitle}>{item.title}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
        <div className={styles.detail} aria-live="polite">
          <span className={styles.detailIndex}>
            {padIndex(active + 1)} / {padIndex(steps.length)}
          </span>
          <h3 key={step.title} className={styles.detailTitle}>
            {step.title}
          </h3>
          <p key={step.detail} className={styles.detailText}>
            {step.detail}
          </p>
        </div>
      </div>
    </div>
  )
}
