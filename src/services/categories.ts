import { isPublicCategory } from '../data/showcase'
import { fetchPublishedProjects, type ProjectListing } from './projects'
import { getSupabaseClient } from './supabase/client'

export interface CategoryEntry {
  id: number
  name: string
  slug: string
  description: string | null
  projects: ProjectListing[]
}

interface CategoryRow {
  category_id: number
  name: string | null
  slug: string | null
  description: string | null
}

export async function fetchCategories(signal?: AbortSignal) {
  const supabase = await getSupabaseClient()
  let query = supabase
    .from('categories')
    .select('category_id, name, slug, description')
    .order('category_id', { ascending: true })
  if (signal) query = query.abortSignal(signal)
  const { data, error } = await query.returns<CategoryRow[]>()
  if (error) throw new Error(`Could not load categories: ${error.message}`)
  return (data ?? []).filter((row): row is CategoryRow & { name: string; slug: string } => Boolean(row.name && row.slug))
}

export async function fetchCategoryIndex(signal?: AbortSignal): Promise<CategoryEntry[]> {
  const [categories, projects] = await Promise.all([fetchCategories(signal), fetchPublishedProjects(signal)])
  const entries = categories.map(
    (row): CategoryEntry => ({
      id: row.category_id,
      name: row.name,
      slug: row.slug,
      description: row.description?.trim() || null,
      projects: projects.filter((project) => project.category?.slug === row.slug),
    }),
  )
  const known = new Set(entries.map((entry) => entry.slug))
  for (const project of projects) {
    const category = project.category
    if (!category || known.has(category.slug)) continue
    known.add(category.slug)
    entries.push({
      id: -entries.length - 1,
      name: category.name,
      slug: category.slug,
      description: null,
      projects: projects.filter((item) => item.category?.slug === category.slug),
    })
  }
  return entries.filter((entry) => isPublicCategory(entry.slug))
}
