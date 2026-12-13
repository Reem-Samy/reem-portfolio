import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef } from 'react'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import styles from './ProjectOverview.module.css'

gsap.registerPlugin(ScrollTrigger)

interface ProjectOverviewProps {
  text: string
}

export function ProjectOverview({ text }: ProjectOverviewProps) {
  const rootRef = useRef<HTMLElement>(null)
  const words = text.split(/\s+/)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        root.querySelectorAll('[data-word]'),
        { opacity: 0.16 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: { trigger: root, start: 'top 78%', end: 'bottom 62%', scrub: true },
        },
      )
    })
    return () => mm.revert()
  }, [text])

  return (
    <section ref={rootRef} className={styles.overview} aria-labelledby="project-overview">
      <div className={`container ${styles.grid}`}>
        <div className={styles.aside} data-reveal="fade">
          <SectionLabel>Overview</SectionLabel>
          <h2 id="project-overview" className="visually-hidden">
            Overview
          </h2>
        </div>
        <p className={styles.text}>
          {words.map((word, index) => (
            <span key={index} data-word>
              {word}
              {index < words.length - 1 && ' '}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}
