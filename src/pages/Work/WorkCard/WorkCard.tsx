import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '../../../config/navigation'
import type { ProjectListing } from '../../../services/projects'
import { ScreenFrame } from '../ScreenFrame/ScreenFrame'
import styles from './WorkCard.module.css'

interface WorkCardProps {
  project: ProjectListing
  eager?: boolean
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M7 17 17 7M8.5 7H17v8.5" strokeLinecap="square" />
    </svg>
  )
}

export function WorkCard({ project, eager = false }: WorkCardProps) {
  return (
    <Link to={ROUTES.project(project.slug)} className={styles.card} data-cursor="explore" viewTransition>
      <span className={styles.stage} data-card="stage">
        {project.previewUrl && <ScreenFrame src={project.previewUrl} loading={eager ? 'eager' : 'lazy'} />}
        <span className={styles.go} aria-hidden="true">
          <ArrowIcon />
        </span>
      </span>
      <span className={styles.nameMask}>
        <span className={styles.name} data-card="name">
          {project.title}
        </span>
      </span>
      {project.description && (
        <span className={styles.description} data-card="text">
          {project.description}
        </span>
      )}
      {project.tags.length > 0 && (
        <span className={styles.tags}>
          {project.tags.map((tag, index) => (
            <span key={tag} className={styles.tag} style={{ '--i': index } as CSSProperties} data-card="tag">
              {tag}
            </span>
          ))}
        </span>
      )}
    </Link>
  )
}
