import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import type { ProjectListing } from '../../../services/projects'
import { WorkCard } from '../WorkCard/WorkCard'
import { WorkFilters, type FilterOption } from '../WorkFilters/WorkFilters'
import styles from './WorkGrid.module.css'

gsap.registerPlugin(ScrollTrigger)

interface WorkGridProps {
  /** The projects to show (already filtered). */
  projects: ProjectListing[]
  filters: FilterOption[]
  total: number
  /** Selected category slug, or null for all projects. */
  active: string | null
  /** Called with the new category once the current cards have faded out. */
  onFilterChange: (slug: string | null) => void
  /** Shown instead of the grid: loading, error or empty states. */
  status?: ReactNode
}

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * The project grid (reference: weflash.studio/projekte): a spacious two
 * column layout where the right column starts two row gaps lower, so the
 * projects alternate down the page instead of lining up in rows. Projects
 * go left, right, left… in order; on phones they form one column in that
 * same order.
 *
 * Motion (no reduced motion):
 * - Each card reveals once as it comes into view: the image panel unmasks
 *   upwards while the image settles from 118% to 100%, then the name rises
 *   out of its mask, the description fades up and the tags follow one by one.
 * - The right column drifts slightly against the left with the scroll
 *   (two columns and wider screens only).
 * - Once its end reaches the bottom of the screen the section holds in place
 *   for one screen of scrolling while the next section slides up over it,
 *   dimming as it is covered (a pin without added spacing: the page length
 *   doesn't change).
 * - Changing the filter fades the cards out, swaps them and fades the new
 *   ones in; ScrollTrigger is then refreshed for the new layout.
 */
export function WorkGrid({ projects, filters, total, active, onFilterChange, status }: WorkGridProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const switchingRef = useRef(false)
  // Changes whenever the shown cards (or the filter) change, re-running their animations.
  const cardsKey = `${active ?? 'all'}|${projects.map((project) => project.id).join(',')}`

  const handleFilterChange = (slug: string | null) => {
    const grid = gridRef.current
    if (slug === active || switchingRef.current) return
    if (!grid || reduceMotion()) {
      onFilterChange(slug)
      return
    }
    switchingRef.current = true
    gsap.to(grid, {
      autoAlpha: 0,
      y: 24,
      duration: 0.3,
      ease: 'power2.in',
      onComplete: () => onFilterChange(slug),
    })
  }

  // Hold: the section stays put for one screen while the next one rises over it.
  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const inner = section.querySelector<HTMLElement>('[data-grid="inner"]')
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: 'bottom bottom',
            end: () => `+=${window.innerHeight}`,
            pin: true,
            pinSpacing: false,
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
        .to(inner, { opacity: 0.35, ease: 'none' })
    })
    return () => mm.revert()
  }, [])

  // Card reveals, column drift and the filter swap-in, for the current set of cards.
  useLayoutEffect(() => {
    const grid = gridRef.current
    const swapped = switchingRef.current
    switchingRef.current = false
    if (!grid) return
    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (swapped) {
        gsap.fromTo(grid, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' })
      }
      gsap.utils.toArray<HTMLElement>('[data-grid="card"]', grid).forEach((card) => {
        const q = (name: string) => card.querySelectorAll<HTMLElement>(`[data-card="${name}"]`)
        const panel = card.querySelector<HTMLElement>('[data-screen="panel"]')
        const image = card.querySelector<HTMLElement>('[data-screen="image"]')
        const timeline = gsap.timeline({
          defaults: { ease: 'power4.out' },
          scrollTrigger: { trigger: card, start: 'top 88%', toggleActions: 'play none none none' },
        })
        if (panel) {
          timeline.fromTo(
            panel,
            { clipPath: 'inset(100% 0% 0% 0%)' },
            // Cleared afterwards so the panel's glow isn't clipped.
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.25, clearProps: 'clipPath' },
            0,
          )
        }
        if (image) timeline.fromTo(image, { scale: 1.18 }, { scale: 1, duration: 1.6, ease: 'expo.out' }, 0)
        // A card may have no description or tags; only the parts it has are animated.
        const reveal = (name: string, from: gsap.TweenVars, to: gsap.TweenVars, at: number) => {
          const targets = q(name)
          if (targets.length > 0) timeline.fromTo(targets, from, to, at)
        }
        reveal('name', { yPercent: 110 }, { yPercent: 0, duration: 0.9 }, 0.25)
        reveal('text', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 0.38)
        reveal(
          'tag',
          { autoAlpha: 0, y: 10 },
          { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out' },
          0.48,
        )
      })
    })

    // The right column drifts against the left (two columns only).
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px)', () => {
      const right = grid.querySelector('[data-column="right"]')
      if (!right) return
      gsap.fromTo(
        right,
        { y: 70 },
        {
          y: -70,
          ease: 'none',
          scrollTrigger: { trigger: grid, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )
    })

    ScrollTrigger.refresh()
    return () => mm.revert()
  }, [cardsKey])

  const columns: [ProjectListing[], ProjectListing[]] = [[], []]
  projects.forEach((project, index) => columns[index % 2].push(project))
  const order = new Map(projects.map((project, index) => [project.id, index]))

  return (
    <div className={styles.holder}>
      <section ref={sectionRef} className={styles.section} aria-labelledby="work-grid-title">
        <div className={`container ${styles.inner}`} data-grid="inner">
          <header className={styles.head}>
            <h2 id="work-grid-title" className="visually-hidden">
              Projects
            </h2>
            <SectionLabel>All work</SectionLabel>
            {filters.length > 0 && (
              <WorkFilters options={filters} total={total} active={active} onChange={handleFilterChange} />
            )}
          </header>

          {status ?? (
            <div ref={gridRef} className={styles.grid}>
              {columns.map((column, columnIndex) => (
                <div key={columnIndex} className={styles.column} data-column={columnIndex === 0 ? 'left' : 'right'}>
                  {column.map((project) => {
                    const index = order.get(project.id) ?? 0
                    return (
                      <div key={project.id} className={styles.item} style={{ order: index }} data-grid="card">
                        <WorkCard project={project} eager={index < 2} />
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
