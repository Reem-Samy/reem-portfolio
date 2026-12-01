import { getSupabaseClient } from './supabase/client'

/**
 * Project data from Supabase (`public.projects`, joined with `public.categories`).
 * Only published projects are readable with the public key (Row Level Security).
 */

/** What a project card needs. */
export interface ProjectSummary {
  id: number
  slug: string
  title: string
  /** Card label under the title (the project's type, falling back to its category). */
  label: string
  /** Portrait cover (gallery card) URL, or null when the project has none yet. */
  coverUrl: string | null
  /** Landscape preview URL (`projects.image`), shown when a card is opened; null if missing. */
  previewUrl: string | null
}

/** A project for its details page (the page layout is designed later). */
export interface ProjectDetails extends ProjectSummary {
  category: string | null
  shortDescription: string | null
}

interface ProjectRow {
  id: number
  slug: string | null
  title: string | null
  project_type: string | null
  thumbnail_url: string | null
  image: string | null
  short_description?: string | null
  categories: { name: string } | null
}

const SUMMARY_COLUMNS = 'id, slug, title, project_type, thumbnail_url, image, categories(name)'

/** Site-relative image paths (e.g. `/images/...`) are resolved against the app's base URL. */
const resolveImageUrl = (url: string | null) => {
  if (!url) return null
  if (/^https?:\/\//i.test(url)) return url
  return `${import.meta.env.BASE_URL}${url.replace(/^\//, '')}`
}

const toSummary = (row: ProjectRow): ProjectSummary | null => {
  if (!row.slug || !row.title) return null
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    label: row.project_type ?? row.categories?.name ?? '',
    coverUrl: resolveImageUrl(row.thumbnail_url),
    previewUrl: resolveImageUrl(row.image),
  }
}

/** Featured projects for the Home "Selected Work" gallery, in display order. */
export async function fetchFeaturedProjects(signal?: AbortSignal): Promise<ProjectSummary[]> {
  const supabase = await getSupabaseClient()
  let query = supabase
    .from('projects')
    .select(SUMMARY_COLUMNS)
    .eq('is_featured', true)
    .order('sort_order', { ascending: true })
    .order('id', { ascending: true })
  if (signal) query = query.abortSignal(signal)

  const { data, error } = await query.returns<ProjectRow[]>()
  if (error) throw new Error(`Could not load projects: ${error.message}`)
  return (data ?? []).map(toSummary).filter((project): project is ProjectSummary => project !== null)
}

/** One published project by its slug, or null when there is no such project. */
export async function fetchProjectBySlug(slug: string, signal?: AbortSignal): Promise<ProjectDetails | null> {
  const supabase = await getSupabaseClient()
  let query = supabase.from('projects').select(`${SUMMARY_COLUMNS}, short_description`).eq('slug', slug)
  if (signal) query = query.abortSignal(signal)

  const { data, error } = await query.returns<ProjectRow[]>().maybeSingle()
  if (error) throw new Error(`Could not load the project: ${error.message}`)
  if (!data) return null
  const summary = toSummary(data)
  if (!summary) return null
  return {
    ...summary,
    category: data.categories?.name ?? null,
    shortDescription: data.short_description ?? null,
  }
}
