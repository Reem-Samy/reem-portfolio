import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { ROUTES } from '../../../config/navigation'
import type { ProjectListing } from '../../../services/projects'
import { ServicesHeading } from '../shared/ServicesHeading'
import typeStyles from '../shared/Type.module.css'
import styles from './ServicesWork.module.css'

gsap.registerPlugin(ScrollTrigger)

interface ServicesWorkProps {
  /** Published projects with images, featured first (already limited). */
  projects: ProjectListing[]
}

/**
 * Selected work (reference: duo-studio.co/services "See what we can do"):
 * the heading holds on the left while project images pass in two columns
 * on the right, the first column set lower and travelling faster than the
 * second. Each image carries the project's category and name on small
 * frosted tags; hovering one turns the site cursor into a VIEW PROJECT tag
 * and eases the image in. Reduced motion: no column drift.
 */
export function ServicesWork({ projects }: ServicesWorkProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  const projectsKey = projects.map((project) => project.id).join(',')

  useLayoutEffect(() => {
    const grid = gridRef.current
    if (!grid) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px)', () => {
      const drift = (column: string, from: number, to: number) =>
        gsap.fromTo(
          `[data-column="${column}"]`,
          { y: from },
          {
            y: to,
            ease: 'none',
            scrollTrigger: { trigger: grid, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
      drift('a', 140, -140)
      drift('b', 40, -40)
    })
    return () => mm.revert()
  }, [projectsKey])

  if (projects.length === 0) return null
  // Alternate the projects between the two columns, keeping each one's place for the one-column layout.
  const placed = projects.map((project, order) => ({ project, order }))
  const columns = [placed.filter(({ order }) => order % 2 === 0), placed.filter(({ order }) => order % 2 === 1)]

  return (
    <section className={typeStyles.section} aria-labelledby="services-work-title">
      <div ref={gridRef} className={`container ${styles.grid}`}>
        <div className={styles.lead}>
          <div className={typeStyles.titles}>
            <div data-reveal="fade">
              <SectionLabel>Selected work</SectionLabel>
            </div>
            <ServicesHeading id="services-work-title" lines={['See my work', 'in action']} accent={[1]} />
          </div>
        </div>

        {columns.map((column, columnIndex) => (
          <ul key={columnIndex} className={styles.column} data-column={columnIndex === 0 ? 'a' : 'b'}>
            {column.map(({ project, order }) => (
              <li key={project.id} style={{ '--order': order } as CSSProperties}>
                <Link
                  to={ROUTES.project(project.slug)}
                  className={styles.card}
                  data-cursor="explore"
                  data-cursor-label="View project"
                  viewTransition
                >
                  <span className={styles.media}>
                    <img
                      className={styles.image}
                      src={project.previewUrl ?? ''}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  </span>
                  {project.category && <span className={`${styles.tag} ${styles.category}`}>{project.category.name}</span>}
                  <span className={`${styles.tag} ${styles.name}`}>{project.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  )
}
