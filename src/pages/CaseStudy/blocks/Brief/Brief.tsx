import { gsap } from 'gsap'
import { useRef } from 'react'
import type { GoalItem } from '../../../../data/caseStudies/types'
import { padIndex } from '../../../ProjectDetails/projectFormat'
import { MOTION_QUERY, useMotion } from '../../motion'
import styles from './Brief.module.css'

interface BriefProps {
  problem: string
  question: string
  goals: GoalItem[]
}

export function Brief({ problem, question, goals }: BriefProps) {
  const ref = useRef<HTMLDivElement>(null)

  useMotion(ref, (mm, root) => {
    mm.add(MOTION_QUERY, () => {
      gsap.fromTo(
        root.querySelector('[data-brief="link"]'),
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top 70%', end: 'bottom 70%', scrub: true },
        },
      )
      gsap.fromTo(
        root.querySelectorAll('[data-brief="goal"]'),
        { y: 60, autoAlpha: 0, rotateX: -25 },
        {
          y: 0,
          autoAlpha: 1,
          rotateX: 0,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: { trigger: root.querySelector('[data-brief="goals"]'), start: 'top 85%', end: 'top 45%', scrub: true },
        },
      )
      gsap.fromTo(
        root.querySelector('[data-brief="question"]'),
        { clipPath: 'inset(0% 100% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: { trigger: root.querySelector('[data-brief="question"]'), start: 'top 80%', end: 'top 40%', scrub: true },
        },
      )
    })
  })

  return (
    <div ref={ref} className="container">
      <div className={styles.grid}>
        <div className={styles.problem} data-reveal="fade">
          <p className={styles.label}>The problem</p>
          <p className={styles.problemText}>{problem}</p>
        </div>
        <span className={styles.link} aria-hidden="true">
          <span data-brief="link" />
        </span>
        <div className={styles.questionWrap}>
          <p className={styles.label} data-reveal="fade">
            The question
          </p>
          <p className={styles.question} data-brief="question">
            {question}
          </p>
        </div>
      </div>
      <ol className={styles.goals} data-brief="goals" aria-label="Project goals">
        {goals.map((goal, index) => (
          <li key={goal.title} className={styles.goal} data-brief="goal">
            <span className={styles.goalIndex}>{padIndex(index + 1)}</span>
            <strong className={styles.goalTitle}>{goal.title}</strong>
            <span className={styles.goalDetail}>{goal.detail}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
