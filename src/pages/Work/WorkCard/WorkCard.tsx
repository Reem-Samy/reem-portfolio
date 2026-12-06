import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '../../../config/navigation'
import type { ProjectListing } from '../../../services/projects'
import { ScreenFrame } from '../ScreenFrame/ScreenFrame'
import styles from './WorkCard.module.css'

interface WorkCardProps {
  project: ProjectListing
  /** Load the image eagerly (the first cards) or lazily. */
  eager?: boolean
}

/** Up-right arrow (touch screens show it on the image as the tap target). */
function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M7 17 17 7M8.5 7H17v8.5" strokeLinecap="square" />
    </svg>
  )
}

/**
 * A project in the Work grid (reference: weflash.studio project cards):
 * the landscape image as a screen in a dark panel, then the project name,
 * its one-line description and its tags. No box around it: the image is
 * the focus. The whole card links to the project's page.
 *
 * Hover (fine pointers): the image eases in to 104%, the panel's light
 * warms and the tags fill white one after another; anywhere over the card
 * the site cursor turns into the EXPLORE label (`data-cursor`). Touch screens show an arrow button on
 * the image instead. Parts are marked `data-card` for the scroll reveal.
 */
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
