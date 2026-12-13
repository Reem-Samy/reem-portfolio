import { gsap } from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import { Button } from '../../components/Button/Button'
import { SectionLabel } from '../../components/SectionLabel/SectionLabel'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useRootOutletContext } from '../../layouts/RootLayout/rootOutletContext'
import { fetchCategoryIndex } from '../../services/categories'
import styles from './Categories.module.css'
import { CategoryAccordion } from './CategoryAccordion/CategoryAccordion'

const pad = (value: number) => String(value).padStart(2, '0')

export function CategoriesPage() {
  const pageRef = useRef<HTMLElement>(null)
  const { isRevealed } = useRootOutletContext()
  const result = useAsyncData(fetchCategoryIndex, 'category-index')
  const populated = result.status === 'ready' ? result.data.filter((category) => category.projects.length > 0) : []
  const total = populated.reduce((sum, category) => sum + category.projects.length, 0)
  const ready = result.status === 'ready' && populated.length > 0

  useLayoutEffect(() => {
    const page = pageRef.current
    if (!page) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const lines = page.querySelectorAll('[data-hero="line"]')
      const fades = page.querySelectorAll('[data-hero="fade"]')
      const panels = page.querySelectorAll('[data-intro]')
      if (!isRevealed) {
        gsap.set(lines, { yPercent: 110 })
        gsap.set(fades, { autoAlpha: 0, y: 16 })
        gsap.set(panels, { clipPath: 'inset(100% 0% 0% 0%)', y: 60 })
        return
      }
      gsap
        .timeline({ defaults: { ease: 'expo.out' }, delay: 0.05 })
        .fromTo(lines, { yPercent: 110 }, { yPercent: 0, duration: 1.2, stagger: 0.1 })
        .fromTo(fades, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08 }, 0.2)
        .fromTo(
          panels,
          { clipPath: 'inset(100% 0% 0% 0%)', y: 60 },
          { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: 1.3, stagger: 0.09, clearProps: 'clipPath,y' },
          0.25,
        )
    })
    return () => mm.revert()
  }, [isRevealed, ready])

  return (
    <main ref={pageRef} className={styles.page}>
      <title>Categories — Reem Samy</title>
      <section className={`container ${styles.stage}`} aria-labelledby="categories-title">
        <header className={styles.head}>
          <div className={styles.heading}>
            <div data-hero="fade">
              <SectionLabel>Browse by discipline</SectionLabel>
            </div>
            <h1 id="categories-title" className={styles.title}>
              <span className={styles.mask}>
                <span className={styles.line} data-hero="line">
                  All
                </span>
              </span>{' '}
              <span className={styles.mask}>
                <span className={`${styles.line} text-accent`} data-hero="line">
                  categories.
                </span>
              </span>
            </h1>
          </div>
          {ready && (
            <p className={styles.meta} data-hero="fade">
              <span>
                <b>{pad(populated.length)}</b> disciplines
              </span>
              <span>
                <b>{pad(total)}</b> projects
              </span>
              <span className={styles.hint}>Hover or tap a card to open it</span>
            </p>
          )}
        </header>

        <div className={styles.gallery}>
          {result.status === 'loading' && (
            <p className={styles.status} role="status">
              Loading categories…
            </p>
          )}
          {result.status === 'error' && (
            <div className={styles.status} role="alert">
              <p>The categories couldn’t be loaded right now.</p>
              <Button variant="outline" icon="none" onClick={result.retry}>
                Try again
              </Button>
            </div>
          )}
          {result.status === 'ready' && populated.length === 0 && (
            <p className={styles.status}>No categories have been published yet.</p>
          )}
          {ready && <CategoryAccordion categories={populated} />}
        </div>
      </section>
    </main>
  )
}
