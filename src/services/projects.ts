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

/** A project category (`public.categories`). */
export interface ProjectCategory {
  name: string
  slug: string
}

/** A project on the Work page: card content plus its category and tags. */
export interface ProjectListing extends ProjectSummary {
  /** Marked as featured (`projects.is_featured`); featured projects come first. */
  featured: boolean
  /** One-line description (`projects.short_description`), if written. */
  description: string | null
  category: ProjectCategory | null
  /** Tag labels: the category first, then any project types it doesn't already cover. */
  tags: string[]
}

interface ListingRow extends Omit<ProjectRow, 'categories'> {
  is_featured: boolean | null
  short_description: string | null
  categories: ProjectCategory | null
}

const LISTING_COLUMNS =
  'id, slug, title, project_type, thumbnail_url, image, is_featured, short_description, categories(name, slug)'

/**
 * Tag labels for a project. `project_type` may hold several types joined by
 * " . ", " · ", "," or "/" (for example "Web Programing . UI/UX"); a type the
 * category name already contains (UI/UX in "UI/UX Design") isn't repeated.
 */
const toTags = (category: string | null, projectType: string | null) => {
  const tags = category ? [category] : []
  const types = (projectType ?? '')
    .split(/\s+[.·,]\s+|,\s*/)
    .map((type) => type.trim())
    .filter(Boolean)
  for (const type of types) {
    const known = tags.some((tag) => tag.toLowerCase().includes(type.toLowerCase()))
    if (!known) tags.push(type)
  }
  return tags
}

const toListing = (row: ListingRow): ProjectListing | null => {
  const summary = toSummary(row)
  if (!summary) return null
  return {
    ...summary,
    featured: row.is_featured === true,
    description: row.short_description?.trim() || null,
    category: row.categories,
    tags: toTags(row.categories?.name ?? null, row.project_type),
  }
}

/** The last successful result, so returning to the Work page renders at once (and its scroll position can be restored). */
let listingCache: ProjectListing[] | null = null

/** Published projects from the last successful load, or null before the first one. */
export const getCachedPublishedProjects = () => listingCache

/**
 * Every published project for the Work page: featured projects first (in
 * their display order), then the rest by id.
 */
export async function fetchPublishedProjects(signal?: AbortSignal): Promise<ProjectListing[]> {
  const supabase = await getSupabaseClient()
  let query = supabase
    .from('projects')
    .select(LISTING_COLUMNS)
    // Row Level Security already limits the public key to published projects; this keeps the intent explicit.
    .eq('status', 'Published')
    .order('is_featured', { ascending: false })
    .order('sort_order', { ascending: true })
    .order('id', { ascending: true })
  if (signal) query = query.abortSignal(signal)

  const { data, error } = await query.returns<ListingRow[]>()
  if (error) throw new Error(`Could not load projects: ${error.message}`)
  const projects = (data ?? []).map(toListing).filter((project): project is ProjectListing => project !== null)
  listingCache = projects
  return projects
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
