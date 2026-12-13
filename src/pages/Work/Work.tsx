import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { Button } from '../../components/Button/Button'
import { ContactCta } from '../../components/ContactCta/ContactCta'
import { isPublicCategory } from '../../data/showcase'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useRootOutletContext } from '../../layouts/RootLayout/rootOutletContext'
import { fetchPublishedProjects, getCachedPublishedProjects, type ProjectListing } from '../../services/projects'
import { CtaSweep } from './CtaSweep/CtaSweep'
import styles from './Work.module.css'
import type { FilterOption } from './WorkFilters/WorkFilters'
import { WorkGrid } from './WorkGrid/WorkGrid'
import { WorkHero } from './WorkHero/WorkHero'
import { WorkList } from './WorkList/WorkList'

const CATEGORY_PARAM = 'category'

function toFilters(projects: ProjectListing[]): FilterOption[] {
  const filters = new Map<string, FilterOption>()
  for (const { category } of projects) {
    if (!category || !isPublicCategory(category.slug)) continue
    const filter = filters.get(category.slug)
    if (filter) filter.count += 1
    else filters.set(category.slug, { ...category, count: 1 })
  }
  return [...filters.values()]
}

export function WorkPage() {
  const { isRevealed } = useRootOutletContext()
  const [searchParams, setSearchParams] = useSearchParams()
  const result = useAsyncData(fetchPublishedProjects, 'published-projects')
  const cached = getCachedPublishedProjects()
  const projects = useMemo(
    () => (result.status === 'ready' ? result.data : (cached ?? [])),
    [result.status, result.data, cached],
  )

  const filters = useMemo(() => toFilters(projects), [projects])
  const requested = searchParams.get(CATEGORY_PARAM)
  const active = filters.some((filter) => filter.slug === requested) ? requested : null
  const visible = active ? projects.filter((project) => project.category?.slug === active) : projects
  const hasFeatured = projects.some((project) => project.featured && project.previewUrl)
  const isMain = (project: ProjectListing) =>
    Boolean(project.previewUrl) && (hasFeatured ? project.featured : true)
  const withImages = visible.filter(isMain)
  const withoutImages = visible.filter((project) => !isMain(project))

  const handleFilterChange = (slug: string | null) => {
    setSearchParams(slug ? { [CATEGORY_PARAM]: slug } : {}, { replace: true, preventScrollReset: true })
  }

  let status = null
  if (projects.length === 0 && result.status === 'loading') {
    status = (
      <p className={styles.status} role="status">
        Loading projects…
      </p>
    )
  } else if (projects.length === 0 && result.status === 'error') {
    status = (
      <div className={styles.status} role="alert">
        <p>The projects couldn’t be loaded right now.</p>
        <Button variant="outline" icon="none" onClick={result.retry}>
          Try again
        </Button>
      </div>
    )
  } else if (visible.length === 0) {
    status = <p className={styles.status}>No published projects here yet.</p>
  } else if (withImages.length === 0) {
    status = <p className={styles.status}>The projects in this category are listed below.</p>
  }

  return (
    <main className={styles.page}>
      <title>Work — Reem Samy</title>
      <WorkHero projects={projects} revealed={isRevealed} />
      <WorkGrid
        projects={withImages}
        filters={filters}
        total={projects.length}
        active={active}
        onFilterChange={handleFilterChange}
        status={status}
      />
      {withoutImages.length > 0 && <WorkList projects={withoutImages} />}
      <CtaSweep>
        <ContactCta />
      </CtaSweep>
    </main>
  )
}
