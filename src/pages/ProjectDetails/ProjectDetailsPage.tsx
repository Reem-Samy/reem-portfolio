import { useCallback } from 'react'
import { useParams } from 'react-router'
import { useAsyncData } from '../../hooks/useAsyncData'
import { fetchProjectDetail } from '../../services/projectDetails'
import { fetchPublishedProjects, getCachedPublishedProjects } from '../../services/projects'
import { NotFoundPage } from '../NotFound/NotFound'
import { ProjectStatus } from './ProjectStatus/ProjectStatus'
import { ProjectView } from './ProjectView/ProjectView'

export function ProjectDetailsPage() {
  const { slug = '' } = useParams()
  const loader = useCallback(
    (signal: AbortSignal) =>
      Promise.all([
        fetchProjectDetail(slug, signal),
        fetchPublishedProjects(signal).catch(() => getCachedPublishedProjects() ?? []),
      ]),
    [slug],
  )
  const result = useAsyncData(loader, `project:${slug}`)
  const cachedTitle = getCachedPublishedProjects()?.find((project) => project.slug === slug)?.title ?? null

  if (result.status === 'loading') return <ProjectStatus state="loading" title={cachedTitle} />
  if (result.status === 'error') return <ProjectStatus state="error" title={cachedTitle} onRetry={result.retry} />

  const [project, projects] = result.data
  if (!project) return <NotFoundPage />
  return <ProjectView key={project.slug} project={project} projects={projects} />
}
