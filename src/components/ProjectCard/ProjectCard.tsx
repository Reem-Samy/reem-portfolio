import type { MouseEvent } from 'react'
import type { ProjectSummary } from '../../services/projects'
import styles from './ProjectCard.module.css'

interface ProjectCardProps {
  project: ProjectSummary
  /** Only the centred item is in the tab order; arrow keys move between projects. */
  focusable: boolean
  /** Load the cover eagerly (items visible first). */
  eager?: boolean
  /** Opens the project's landscape preview; receives the clicked cover image. */
  onOpen: (project: ProjectSummary, image: HTMLElement) => void
}

/**
 * Gallery item in the style of the React Bits Circular Gallery: the portrait
 * cover with softly rounded corners, the project name and its type directly
 * beneath — all moving and rotating together. Sized by `--item-w` / `--item-h`
 * (set by the gallery layout); `--focus` (set by the gallery) dims items away
 * from the centre.
 */
export function ProjectCard({ project, focusable, eager = false, onOpen }: ProjectCardProps) {
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    const image = event.currentTarget.querySelector<HTMLElement>('[data-cover]')
    if (image) onOpen(project, image)
  }

  return (
    <button
      type="button"
      className={styles.card}
      data-cursor="explore"
      tabIndex={focusable ? 0 : -1}
      aria-label={`${project.title}, ${project.label}. Open preview`}
      aria-haspopup="dialog"
      onClick={handleClick}
    >
      <span className={styles.media} data-cover>
        {project.coverUrl ? (
          <img
            className={styles.image}
            src={project.coverUrl}
            alt=""
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
          />
        ) : null}
        <span className={styles.shade} aria-hidden="true" />
      </span>
      <span className={styles.caption} aria-hidden="true">
        <span className={styles.title}>{project.title}</span>
        <span className={styles.label}>{project.label}</span>
      </span>
    </button>
  )
}
