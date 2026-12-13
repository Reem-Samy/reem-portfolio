import { useCallback } from 'react'
import { useParams } from 'react-router'
import { useAsyncData } from '../../hooks/useAsyncData'
import { fetchCaseStudy } from '../../services/caseStudies'
import { fetchPublishedProjects, getCachedPublishedProjects } from '../../services/projects'
import { NotFoundPage } from '../NotFound/NotFound'
import { ProjectStatus } from '../ProjectDetails/ProjectStatus/ProjectStatus'
import { CaseStudyView } from './CaseStudyView/CaseStudyView'

export function CaseStudyPage() {
  const { slug = '' } = useParams()
  const loader = useCallback(
    (signal: AbortSignal) =>
      Promise.all([
        fetchCaseStudy(slug, signal),
        fetchPublishedProjects(signal).catch(() => getCachedPublishedProjects() ?? []),
      ]),
    [slug],
  )
  const result = useAsyncData(loader, `case-study:${slug}`)
  const cachedTitle = getCachedPublishedProjects()?.find((project) => project.slug === slug)?.title ?? null

  if (result.status === 'loading') return <ProjectStatus state="loading" title={cachedTitle} />
  if (result.status === 'error') return <ProjectStatus state="error" title={cachedTitle} onRetry={result.retry} />

  const [found, projects] = result.data
  if (!found) return <NotFoundPage />
  return <CaseStudyView key={found.project.slug} project={found.project} study={found.study} projects={projects} />
}
