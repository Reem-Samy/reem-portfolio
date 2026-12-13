import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '../../../config/navigation'
import type { CategoryEntry } from '../../../services/categories'
import styles from './CategoryIndex.module.css'

gsap.registerPlugin(ScrollTrigger)

const THUMB_LIMIT = 3

interface CategoryIndexProps {
  categories: CategoryEntry[]
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M7 17 17 7M8.5 7H17v8.5" strokeLinecap="square" />
    </svg>
  )
}

function RowBody({ category, index }: { category: CategoryEntry; index: number }) {
  const count = category.projects.length
  const thumbs = category.projects
    .map((project) => project.previewUrl ?? project.coverUrl)
    .filter((src): src is string => Boolean(src))
    .slice(0, THUMB_LIMIT)
  return (
    <>
      <span className={styles.sweep} aria-hidden="true" />
      <span className={styles.index} data-index-cell>
        {String(index + 1).padStart(2, '0')}
      </span>
      <span className={styles.main} data-index-cell>
        <span className={styles.name}>{category.name}</span>
        {category.description && <span className={styles.description}>{category.description}</span>}
      </span>
      <span className={styles.thumbs} aria-hidden="true">
        {thumbs.map((src, thumbIndex) => (
          <span key={src} className={styles.thumb} style={{ zIndex: THUMB_LIMIT - thumbIndex }}>
            <img src={src} alt="" loading="lazy" decoding="async" draggable={false} />
          </span>
        ))}
      </span>
      <span className={styles.meta} data-index-cell>
        <span className={styles.count}>
          {count > 0 ? `${String(count).padStart(2, '0')} ${count === 1 ? 'project' : 'projects'}` : 'Coming soon'}
        </span>
        {count > 0 && (
          <span className={styles.arrow}>
            <ArrowIcon />
          </span>
        )}
      </span>
    </>
  )
}

export function CategoryIndex({ categories }: CategoryIndexProps) {
  const listRef = useRef<HTMLOListElement>(null)

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('[data-index-row]', list).forEach((row) => {
        gsap
          .timeline({
            defaults: { ease: 'power3.out' },
            scrollTrigger: { trigger: row, start: 'top 92%', toggleActions: 'play none none none' },
          })
          .fromTo(row.querySelector('[data-index-rule]'), { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'power2.inOut' }, 0)
          .fromTo(
            row.querySelectorAll('[data-index-cell]'),
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.06 },
            0.15,
          )
      })
    })
    return () => mm.revert()
  }, [categories.length])

  return (
    <section className={styles.section} aria-labelledby="category-index-title">
      <div className="container">
        <h2 id="category-index-title" className="visually-hidden">
          Every category
        </h2>
        <ol ref={listRef} className={styles.list}>
          {categories.map((category, index) => {
            const empty = category.projects.length === 0
            let row: ReactNode
            if (empty) {
              row = (
                <div className={styles.row} data-empty>
                  <RowBody category={category} index={index} />
                </div>
              )
            } else {
              row = (
                <Link to={ROUTES.projectsIn(category.slug)} className={styles.row} viewTransition data-cursor="View">
                  <RowBody category={category} index={index} />
                </Link>
              )
            }
            return (
              <li key={category.slug} className={styles.item} data-index-row>
                <span className={styles.rule} data-index-rule aria-hidden="true" />
                {row}
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
