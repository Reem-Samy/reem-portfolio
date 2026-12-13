import type { ProjectDetail } from '../../services/projectDetails'

export const padIndex = (value: number) => String(value).padStart(2, '0')

export interface BriefRow {
  term: string
  lead: string | null
  list: string[]
}

export function briefRows(project: ProjectDetail): BriefRow[] {
  const rows: BriefRow[] = []
  if (project.objectives) rows.push({ term: 'Objective', lead: project.objectives, list: [] })
  if (project.audience) rows.push({ term: 'Audience', lead: project.audience, list: [] })
  if (project.role || project.contributions.length > 0) {
    rows.push({ term: 'My role', lead: project.role, list: project.contributions })
  }
  return rows
}
