import { Link } from 'react-router'
import { Button } from '../../../components/Button/Button'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { ROUTES } from '../../../config/navigation'
import type { ProjectListing } from '../../../services/projects'
import styles from './ProjectNav.module.css'

interface ProjectNavProps {
  previous: ProjectListing | null
  next: ProjectListing | null
  related: ProjectListing[]
  categoryName: string | null
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M7 17 17 7M8.5 7H17v8.5" strokeLinecap="square" />
    </svg>
  )
}

function RelatedCard({ project }: { project: ProjectListing }) {
  const image = project.previewUrl ?? project.coverUrl
  return (
    <Link to={ROUTES.project(project.slug)} className={styles.card} data-cursor="explore" viewTransition>
      <span className={styles.cardMedia} data-empty={!image || undefined}>
        {image ? (
          <img className={styles.cardImage} src={image} alt="" loading="lazy" decoding="async" draggable={false} />
        ) : (
          <span className={styles.cardInitial} aria-hidden="true">
            {project.title.charAt(0)}
          </span>
        )}
      </span>
      <span className={styles.cardTitle}>{project.title}</span>
      <span className={styles.cardLabel}>{project.label}</span>
    </Link>
  )
}

export function ProjectNav({ previous, next, related, categoryName }: ProjectNavProps) {
  const nextImage = next?.previewUrl ?? next?.coverUrl ?? null

  return (
    <nav className={styles.nav} aria-label="More projects">
      {related.length > 0 && (
        <div className={`container ${styles.related}`}>
          <div className={styles.relatedHead} data-reveal="fade">
            <SectionLabel>More {categoryName ?? 'work'}</SectionLabel>
          </div>
          <ul className={styles.cards}>
            {related.map((project) => (
              <li key={project.id} data-reveal="fade">
                <RelatedCard project={project} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {next && (
        <Link
          to={ROUTES.project(next.slug)}
          className={styles.next}
          data-cursor="explore"
          data-image={nextImage ? 'true' : undefined}
          viewTransition
        >
          {nextImage && (
            <span className={styles.nextMedia} aria-hidden="true">
              <img src={nextImage} alt="" loading="lazy" decoding="async" draggable={false} />
            </span>
          )}
          <span className={`container ${styles.nextInner}`}>
            <span className={styles.nextLabel}>Next project</span>
            <span className={styles.nextTitle}>{next.title}</span>
            <span className={styles.nextMeta}>
              <span>{next.label}</span>
              <span className={styles.nextArrow}>
                <ArrowIcon />
              </span>
            </span>
          </span>
        </Link>
      )}

      <div className={`container ${styles.footer}`}>
        {previous ? (
          <Link to={ROUTES.project(previous.slug)} className={`marker ${styles.previous}`} viewTransition>
            <span className="marker__label">← {previous.title}</span>
          </Link>
        ) : (
          <span />
        )}
        <Button to={ROUTES.projects} variant="outline">
          All projects
        </Button>
      </div>
    </nav>
  )
}
