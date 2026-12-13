import { gsap } from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import { Button } from '../../components/Button/Button'
import { ContactCta } from '../../components/ContactCta/ContactCta'
import { SectionLabel } from '../../components/SectionLabel/SectionLabel'
import { ROUTES } from '../../config/navigation'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useScrollReveal } from '../../hooks/useScrollReveal'
import { useRootOutletContext } from '../../layouts/RootLayout/rootOutletContext'
import { fetchCategoryIndex } from '../../services/categories'
import styles from './Categories.module.css'
import { CategoryIndex } from './CategoryIndex/CategoryIndex'
import { CategoryStrip } from './CategoryStrip/CategoryStrip'

export function CategoriesPage() {
  const pageRef = useRef<HTMLElement>(null)
  const { isRevealed } = useRootOutletContext()
  const result = useAsyncData(fetchCategoryIndex, 'category-index')
  const categories = result.status === 'ready' ? result.data : []
  const populated = categories.filter((category) => category.projects.length > 0)
  const total = populated.reduce((sum, category) => sum + category.projects.length, 0)
  useScrollReveal(pageRef, `${result.status}-${categories.length}`)

  useLayoutEffect(() => {
    const page = pageRef.current
    if (!page) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const lines = page.querySelectorAll('[data-hero="line"]')
      const fades = page.querySelectorAll('[data-hero="fade"]')
      if (!isRevealed) {
        gsap.set(lines, { yPercent: 108 })
        gsap.set(fades, { autoAlpha: 0, y: 20 })
        return
      }
      gsap
        .timeline({ defaults: { ease: 'power4.out' }, delay: 0.1 })
        .fromTo(lines, { yPercent: 108 }, { yPercent: 0, duration: 1.2, stagger: 0.12 })
        .fromTo(fades, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, 0.3)
    })
    return () => mm.revert()
  }, [isRevealed])

  return (
    <main ref={pageRef} className={styles.page}>
      <title>Categories — Reem Samy</title>
      <section className={styles.hero} aria-labelledby="categories-title">
        <div className={`container ${styles.heroInner}`}>
          <div className={styles.titles}>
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
          <div className={styles.aside} data-hero="fade">
            {result.status === 'ready' && (
              <p className={styles.summary}>
                <span className={styles.figure}>{String(populated.length).padStart(2, '0')}</span> disciplines with
                work to see, <span className={styles.figure}>{String(total).padStart(2, '0')}</span> published
                projects in all. Pick one to open its projects.
              </p>
            )}
            <Button to={ROUTES.projects} variant="outline" icon="arrow">
              View all work
            </Button>
          </div>
        </div>
      </section>

      {result.status === 'loading' && (
        <p className={`container ${styles.status}`} role="status">
          Loading categories…
        </p>
      )}
      {result.status === 'error' && (
        <div className={`container ${styles.status}`} role="alert">
          <p>The categories couldn’t be loaded right now.</p>
          <Button variant="outline" icon="none" onClick={result.retry}>
            Try again
          </Button>
        </div>
      )}
      {result.status === 'ready' && categories.length === 0 && (
        <p className={`container ${styles.status}`}>No categories have been published yet.</p>
      )}
      {result.status === 'ready' && categories.length > 0 && (
        <>
          {populated.length > 0 && <CategoryStrip categories={populated} total={total} />}
          <CategoryIndex categories={categories} />
        </>
      )}
      <ContactCta />
    </main>
  )
}
