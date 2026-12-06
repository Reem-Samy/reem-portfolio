import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { Link } from 'react-router'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { ROUTES } from '../../../config/navigation'
import type { ProjectListing } from '../../../services/projects'
import { ScreenFrame } from '../ScreenFrame/ScreenFrame'
import styles from './WorkList.module.css'

gsap.registerPlugin(ScrollTrigger)

interface WorkListProps {
  /** Published projects without images yet (already filtered). */
  projects: ProjectListing[]
}

/** Up-right arrow, as in the site's buttons. */
function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M7 17 17 7M8.5 7H17v8.5" strokeLinecap="square" />
    </svg>
  )
}

/**
 * More projects (reference: weflash.studio/projekte "Noch mehr geflasht."):
 * the published projects that have no images yet, as ruled text rows on a
 * light panel that slides up over the held grid. Each row: the project name,
 * its description and its tags, and an arrow; the whole row links to the
 * project's page.
 *
 * Hover (fine pointers): the other rows fade back, the name slides right and
 * the arrow nudges up-right; a preview screen with the project's cover image
 * (when it has one) follows the pointer up and down the list.
 *
 * Scroll: the panel rises with a torn top edge, tilted slightly and
 * straightening as it comes in; the heading rises line by line and each
 * row's rule draws across before its text rises in (once). At its end the
 * panel holds and slides left while the closing section sweeps in over it
 * from the right (see CtaSweep).
 */
export function WorkList({ projects }: WorkListProps) {
  const pinRef = useRef<HTMLDivElement>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const moveRef = useRef<gsap.QuickToFunc | null>(null)
  const [activeId, setActiveId] = useState<number | null>(null)
  const rowsKey = projects.map((project) => project.id).join(',')
  const previews = projects.filter((project) => project.coverUrl)
  const activeHasPreview = previews.some((project) => project.id === activeId)

  // The preview follows the pointer with a short lag (immediately with reduced motion).
  useLayoutEffect(() => {
    const preview = previewRef.current
    if (!preview) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    moveRef.current = gsap.quickTo(preview, 'y', { duration: reduce ? 0 : 0.6, ease: 'power3.out' })
    return () => {
      moveRef.current = null
      gsap.killTweensOf(preview)
    }
  }, [previews.length])

  const handlePointerMove = (event: PointerEvent<HTMLUListElement>) => {
    if (event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    moveRef.current?.(event.clientY - bounds.top)
  }

  useLayoutEffect(() => {
    const pin = pinRef.current
    const section = sectionRef.current
    if (!pin || !section) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Rising in: tilted slightly, straightening as it comes up the screen.
      gsap.fromTo(
        section,
        { rotate: -2.2 },
        {
          rotate: 0,
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top bottom', end: 'top 25%', scrub: true },
        },
      )
      // At its end: holds (a pin without added spacing) and slides left as the closing
      // section sweeps in over it.
      gsap.fromTo(section, { x: 0, xPercent: 0 }, {
        x: 0,
        xPercent: -35,
        ease: 'none',
        scrollTrigger: {
          trigger: pin,
          start: 'bottom bottom',
          end: () => `+=${window.innerHeight}`,
          pin: true,
          pinSpacing: false,
          scrub: true,
        },
      })

      const q = (name: string, root: Element = section) =>
        gsap.utils.toArray<HTMLElement>(`[data-list="${name}"]`, root)
      gsap
        .timeline({
          defaults: { ease: 'power4.out' },
          scrollTrigger: { trigger: section, start: 'top 70%', toggleActions: 'play none none none' },
        })
        .fromTo(q('label'), { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.8 }, 0)
        .fromTo(q('line'), { yPercent: 108 }, { yPercent: 0, duration: 1.1, stagger: 0.1 }, 0.1)
        .fromTo(q('intro'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out' }, 0.35)

      q('row').forEach((row) => {
        gsap
          .timeline({
            defaults: { ease: 'power3.out' },
            scrollTrigger: { trigger: row, start: 'top 92%', toggleActions: 'play none none none' },
          })
          .fromTo(
            row.querySelector('[data-list="rule"]'),
            { scaleX: 0 },
            { scaleX: 1, duration: 1, ease: 'power2.inOut' },
            0,
          )
          .fromTo(q('cell', row), { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.06 }, 0.2)
      })
    })
    // The panel's pin was added after the page's other triggers were measured: re-measure all.
    ScrollTrigger.refresh()
    return () => mm.revert()
  }, [rowsKey])

  return (
    // The holder keeps the pinned panel's spacer out of the page's own markup.
    <div className={styles.holder}>
      <div ref={pinRef}>
        <section ref={sectionRef} className={styles.section} aria-labelledby="work-more-title">
          <div className={`container ${styles.inner}`}>
            <header className={styles.head}>
              <div className={styles.titles}>
                <div data-list="label">
                  <SectionLabel className={styles.label}>Also in the portfolio</SectionLabel>
                </div>
                <h2 id="work-more-title" className={styles.heading}>
                  <span className={styles.lineMask}>
                    <span className={styles.line} data-list="line">
                      More
                    </span>
                  </span>{' '}
                  <span className={styles.lineMask}>
                    <span className={`${styles.line} text-accent`} data-list="line">
                      projects.
                    </span>
                  </span>
                </h2>
              </div>
              <p className={styles.intro} data-list="intro">
                Further projects across design and development. Each row opens the project’s page.
              </p>
            </header>

            <div className={styles.listArea}>
              <ul className={styles.list} onPointerMove={handlePointerMove} onPointerLeave={() => setActiveId(null)}>
                {projects.map((project) => (
                  <li key={project.id} className={styles.item} data-list="row">
                    <span className={styles.rule} data-list="rule" aria-hidden="true" />
                    <Link
                      to={ROUTES.project(project.slug)}
                      className={styles.row}
                      viewTransition
                      onPointerEnter={(event) => {
                        if (event.pointerType === 'mouse') setActiveId(project.id)
                      }}
                    >
                      <span className={styles.name} data-list="cell">
                        {project.title}
                      </span>
                      <span className={styles.description} data-list="cell">
                        {project.description}
                      </span>
                      <span className={styles.meta} data-list="cell">
                        <span>{project.tags.join(' · ')}</span>
                        <span className={styles.arrow}>
                          <ArrowIcon />
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              {/* Decorative: the row link names the project. */}
              {previews.length > 0 && (
                <div
                  ref={previewRef}
                  className={styles.preview}
                  data-visible={activeHasPreview || undefined}
                  aria-hidden="true"
                >
                  {previews.map((project) => (
                    <span
                      key={project.id}
                      className={styles.previewItem}
                      data-active={project.id === activeId || undefined}
                    >
                      <ScreenFrame src={project.coverUrl as string} />
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
