import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '../../../config/navigation'
import type { CategoryEntry } from '../../../services/categories'
import styles from './CategoryStrip.module.css'

gsap.registerPlugin(ScrollTrigger)

interface CategoryStripProps {
  categories: CategoryEntry[]
  total: number
}

export function CategoryStrip({ categories, total }: CategoryStripProps) {
  const stripRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const strip = stripRef.current
    if (!strip) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        strip.querySelectorAll('[data-segment]'),
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.08,
          scrollTrigger: { trigger: strip, start: 'top 90%', toggleActions: 'play none none none' },
        },
      )
    })
    return () => mm.revert()
  }, [categories.length])

  return (
    <section className={styles.section} aria-label="Projects by category">
      <div className="container">
        <div ref={stripRef} className={styles.strip}>
          {categories.map((category, index) => (
            <Link
              key={category.slug}
              to={ROUTES.projectsIn(category.slug)}
              className={styles.segment}
              style={{ '--share': category.projects.length, '--shade': index } as CSSProperties}
              data-segment
              viewTransition
              aria-label={`${category.name}, ${category.projects.length} of ${total} projects`}
            >
              <span className={styles.count}>{String(category.projects.length).padStart(2, '0')}</span>
              <span className={styles.name}>{category.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
