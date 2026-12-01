import { useCallback } from 'react'
import { Link, useParams } from 'react-router'
import { ROUTES } from '../../config/navigation'
import { useAsyncData } from '../../hooks/useAsyncData'
import { fetchProjectBySlug } from '../../services/projects'
import { PagePlaceholder } from '../PagePlaceholder/PagePlaceholder'
import styles from './ProjectDetailsPage.module.css'

/**
 * Project details route (`/projects/:slug`): one template for every project.
 * Looks the project up in Supabase by its slug and handles loading, error,
 * and not-found states. The page's visual design arrives later; for now it
 * shows the project's name and type from the database.
 */
export function ProjectDetailsPage() {
  const { slug = '' } = useParams()
  const loader = useCallback((signal: AbortSignal) => fetchProjectBySlug(slug, signal), [slug])
  const project = useAsyncData(loader, slug)

  if (project.status === 'loading') {
    return (
      <PagePlaceholder title="Project">
        <p className={styles.note} role="status">
          Loading project…
        </p>
      </PagePlaceholder>
    )
  }

  if (project.status === 'error') {
    return (
      <PagePlaceholder title="Project">
        <p className={styles.note}>This project couldn’t be loaded right now.</p>
        <button type="button" className={styles.action} onClick={project.retry}>
          Try again
        </button>
      </PagePlaceholder>
    )
  }

  if (!project.data) {
    return (
      <PagePlaceholder title="Project not found">
        <Link to={ROUTES.projects} className={styles.action}>
          See all projects
        </Link>
      </PagePlaceholder>
    )
  }

  return (
    <PagePlaceholder title={project.data.title}>
      <p className={styles.label} data-project-slug={project.data.slug}>
        {project.data.label}
      </p>
    </PagePlaceholder>
  )
}
