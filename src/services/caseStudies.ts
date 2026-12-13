import { CASE_STUDY_LOADERS, hasCaseStudy } from '../data/caseStudies'
import type { CaseStudy } from '../data/caseStudies/types'
import { isPublicProject } from '../data/showcase'
import { fetchProjectDetail, type ProjectDetail } from './projectDetails'

export interface CaseStudyResult {
  project: ProjectDetail
  study: CaseStudy
}

export async function fetchCaseStudy(slug: string, signal?: AbortSignal): Promise<CaseStudyResult | null> {
  if (!hasCaseStudy(slug) || !isPublicProject(slug)) return null
  const [project, study] = await Promise.all([fetchProjectDetail(slug, signal), CASE_STUDY_LOADERS[slug]()])
  return project ? { project, study } : null
}

export { hasCaseStudy }
