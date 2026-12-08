import type { MouseEvent } from 'react'
import type { ProjectSummary } from '../../services/projects'
import styles from './ProjectCard.module.css'

interface ProjectCardProps {
  project: ProjectSummary
  focusable: boolean
  eager?: boolean
  onOpen: (project: ProjectSummary, image: HTMLElement) => void
}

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
