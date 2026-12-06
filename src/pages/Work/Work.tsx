import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { Button } from '../../components/Button/Button'
import { ContactCta } from '../../components/ContactCta/ContactCta'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useRootOutletContext } from '../../layouts/RootLayout/rootOutletContext'
import { fetchPublishedProjects, getCachedPublishedProjects, type ProjectListing } from '../../services/projects'
import { CtaSweep } from './CtaSweep/CtaSweep'
import styles from './Work.module.css'
import type { FilterOption } from './WorkFilters/WorkFilters'
import { WorkGrid } from './WorkGrid/WorkGrid'
import { WorkHero } from './WorkHero/WorkHero'
import { WorkList } from './WorkList/WorkList'

/** URL search parameter holding the selected category's slug. */
const CATEGORY_PARAM = 'category'

/** Categories with published projects, in the order they first appear, with their counts. */
function toFilters(projects: ProjectListing[]): FilterOption[] {
  const filters = new Map<string, FilterOption>()
  for (const { category } of projects) {
    if (!category) continue
    const filter = filters.get(category.slug)
    if (filter) filter.count += 1
    else filters.set(category.slug, { ...category, count: 1 })
  }
  return [...filters.values()]
}

/**
 * Work page (`/projects`; structure and motion reference:
 * weflash.studio/projekte), with every published project from Supabase:
 * 1. Hero — SELECTED WORK. inside a turning helix of project screens; it
 *    holds while the grid slides over it.
 * 2. Grid — the category filter and the projects with images, in two
 *    staggered columns; it holds while the next section rises over it.
 * 3. More projects — published projects without images yet, as text rows
 *    on a light panel (only when there are any).
 * 4. The shared closing call to action, sweeping in from the right over the
 *    held section before it; the footer follows from the layout.
 *
 * The selected category lives in the URL (`?category=…`), so it survives
 * going to a project and back. Projects are kept from the last load, so a
 * return visit renders straight away and the browser can restore the
 * scroll position; they are refreshed in the background.
 */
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
  // An unknown category (an old link, say) falls back to all projects.
  const active = filters.some((filter) => filter.slug === requested) ? requested : null
  const visible = active ? projects.filter((project) => project.category?.slug === active) : projects
  const withImages = visible.filter((project) => project.previewUrl)
  const withoutImages = visible.filter((project) => !project.previewUrl)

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
