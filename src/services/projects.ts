import { getSupabaseClient } from './supabase/client'

export interface ProjectSummary {
  id: number
  slug: string
  title: string
  label: string
  coverUrl: string | null
  previewUrl: string | null
}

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

export interface ProjectCategory {
  name: string
  slug: string
}

export interface ProjectListing extends ProjectSummary {
  featured: boolean
  description: string | null
  category: ProjectCategory | null
  tags: string[]
}

interface ListingRow extends Omit<ProjectRow, 'categories'> {
  is_featured: boolean | null
  short_description: string | null
  categories: ProjectCategory | null
}

const LISTING_COLUMNS =
  'id, slug, title, project_type, thumbnail_url, image, is_featured, short_description, categories(name, slug)'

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

let listingCache: ProjectListing[] | null = null

export const getCachedPublishedProjects = () => listingCache

export async function fetchPublishedProjects(signal?: AbortSignal): Promise<ProjectListing[]> {
  const supabase = await getSupabaseClient()
  let query = supabase
    .from('projects')
    .select(LISTING_COLUMNS)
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
