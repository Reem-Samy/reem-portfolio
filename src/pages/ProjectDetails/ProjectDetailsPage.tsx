import { useCallback } from 'react'
import { useParams } from 'react-router'
import { Button } from '../../components/Button/Button'
import { useAsyncData } from '../../hooks/useAsyncData'
import { fetchProjectBySlug } from '../../services/projects'
import { NotFoundPage } from '../NotFound/NotFound'
import { PagePlaceholder } from '../PagePlaceholder/PagePlaceholder'
import styles from './ProjectDetailsPage.module.css'

/**
 * Project details route (`/projects/:slug`): one template for every project.
 * Looks the project up in Supabase by its slug and handles loading, error,
 * and not-found states (a slug that doesn't exist shows the 404 page; a
 * failed lookup offers to try again). The page's visual design arrives later; for now it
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
        <Button variant="outline" icon="none" onClick={project.retry}>
          Try again
        </Button>
      </PagePlaceholder>
    )
  }

  // Supabase answered and there's no such project: the 404 page.
  if (!project.data) return <NotFoundPage />

  return (
    <PagePlaceholder title={project.data.title}>
      <p className={styles.label} data-project-slug={project.data.slug}>
        {project.data.label}
      </p>
    </PagePlaceholder>
  )
}
