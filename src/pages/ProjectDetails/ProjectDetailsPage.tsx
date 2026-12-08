import { useCallback } from 'react'
import { useParams } from 'react-router'
import { Button } from '../../components/Button/Button'
import { useAsyncData } from '../../hooks/useAsyncData'
import { fetchProjectBySlug } from '../../services/projects'
import { NotFoundPage } from '../NotFound/NotFound'
import { PagePlaceholder } from '../PagePlaceholder/PagePlaceholder'
import styles from './ProjectDetailsPage.module.css'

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

  if (!project.data) return <NotFoundPage />

  return (
    <PagePlaceholder title={project.data.title}>
      <p className={styles.label} data-project-slug={project.data.slug}>
        {project.data.label}
      </p>
    </PagePlaceholder>
  )
}
