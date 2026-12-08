import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef } from 'react'
import type { ResumeStat } from '../../../data/resume'
import section from '../shared/Section.module.css'
import styles from './ResumeStats.module.css'

gsap.registerPlugin(ScrollTrigger)

const HIGHLIGHT = 1

interface ResumeStatsProps {
  stats: ResumeStat[]
}

export function ResumeStats({ stats }: ResumeStatsProps) {
  const rootRef = useRef<HTMLElement>(null)
  const key = stats.map((stat) => `${stat.value}${stat.suffix}`).join('|')

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const cells = gsap.utils.toArray<HTMLElement>('[data-stat="cell"]', root)
      const numbers = gsap.utils.toArray<HTMLElement>('[data-stat="value"]', root)
      const counters = numbers.map(() => ({ value: 0 }))
      const timeline = gsap
        .timeline({ paused: true })
        .fromTo(
          cells,
          { clipPath: 'inset(0% 50% 0% 50%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.out', stagger: 0.08 },
          0,
        )
      numbers.forEach((number, index) => {
        const target = Number(number.dataset.target ?? 0)
        timeline.fromTo(
          counters[index],
          { value: 0 },
          {
            value: target,
            duration: 1.6,
            ease: 'power3.out',
            onUpdate: () => {
              number.textContent = String(Math.round(counters[index].value))
            },
          },
          0.15 + index * 0.08,
        )
      })
      ScrollTrigger.create({
        trigger: root,
        start: 'top 80%',
        onEnter: () => timeline.play(0),
        onLeaveBack: () => timeline.pause(0),
      })
    })
    return () => mm.revert()
  }, [key])

  return (
    <section ref={rootRef} className={section.section} aria-label="At a glance">
      <div className={section.inner}>
        <dl className={styles.row}>
          {stats.map((stat, index) => (
            <div key={stat.label} className={styles.cell} data-stat="cell" data-highlight={index === HIGHLIGHT || undefined}>
              <dt className={styles.label}>{stat.label}</dt>
              <dd className={styles.value}>
                <span data-stat="value" data-target={stat.value}>
                  {stat.value}
                </span>
                {stat.suffix}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
