import { isPublicProject, localProject, SHOWCASES } from '../data/showcase'
import type { HeroStage, ProjectFeature, ShowcaseBlock, ShowcaseImage } from '../data/showcase/types'
import { resolveImageUrl, toTags, type ProjectCategory } from './projects'
import { getSupabaseClient } from './supabase/client'

export type ProjectMediaKind = 'image' | 'video'

export interface ProjectMedia {
  kind: ProjectMediaKind
  src: string
  alt: string
  caption: string | null
  width: number | null
  height: number | null
  srcSet?: string
  device?: boolean
}

export interface ProjectTool {
  name: string
  kind: string | null
}

export type ProjectLinkKind = 'live' | 'behance' | 'github'

export interface ProjectLink {
  kind: ProjectLinkKind
  label: string
  url: string
}

export interface ProjectDetail {
  id: number
  slug: string
  title: string
  category: ProjectCategory | null
  projectType: string | null
  tags: string[]
  summary: string | null
  description: string | null
  objectives: string | null
  audience: string | null
  role: string | null
  contributions: string[]
  outcome: string | null
  deliverables: string[]
  year: number | null
  duration: string | null
  tools: ProjectTool[]
  hero: ProjectMedia | null
  stage: HeroStage | null
  cover: ProjectMedia | null
  gallery: ProjectMedia[]
  features: ProjectFeature[]
  links: ProjectLink[]
  hasCaseStudy: boolean
  blocks: ShowcaseBlock[]
}

interface DetailRow {
  id: number
  slug: string | null
  title: string | null
  project_type: string | null
  short_description: string | null
  description: string | null
  objectives: string | null
  target_audience: string | null
  project_role: string | null
  contributions: string | null
  outcomes: string | null
  deliverables: string | null
  project_date: string | null
  duration: string | null
  image: string | null
  thumbnail_url: string | null
  live_url: string | null
  behance_url: string | null
  github_url: string | null
  categories: ProjectCategory | null
  project_images: { image_url: string | null; alt_text: string | null; sort_order: number | null }[] | null
  project_tools: { tools: { name: string | null; tool_type: string | null } | null }[] | null
  project_case_studies: { id: number } | { id: number }[] | null
}

const DETAIL_COLUMNS = [
  'id, slug, title, project_type, short_description, description, objectives, target_audience',
  'project_role, contributions, outcomes, deliverables, project_date, duration, image, thumbnail_url',
  'live_url, behance_url, github_url, categories(name, slug)',
  'project_images(image_url, alt_text, sort_order), project_tools(tools(name, tool_type)), project_case_studies(id)',
].join(', ')

const VIDEO_PATTERN = /\.(mp4|webm|mov|m4v)(\?.*)?$/i

const clean = (value: string | null | undefined) => value?.trim() || null

const capitalise = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

export function splitList(value: string | null) {
  const text = clean(value)?.replace(/\.$/, '')
  if (!text) return []
  let parts = text.split(/\s*,\s*/)
  if (parts.length === 1) parts = text.split(/\s+and\s+/)
  return parts
    .map((part) => part.replace(/^and\s+/i, '').trim())
    .filter(Boolean)
    .map(capitalise)
}

const fileName = (url: string) => decodeURIComponent(url.split('?')[0].split('/').pop() ?? '')

const toMedia = (
  src: string | null,
  alt: string,
  caption: string | null = null,
  size: { width: number; height: number } | null = null,
): ProjectMedia | null => {
  const url = resolveImageUrl(src)
  if (!url) return null
  return {
    kind: VIDEO_PATTERN.test(url) ? 'video' : 'image',
    src: url,
    alt,
    caption,
    width: size?.width ?? null,
    height: size?.height ?? null,
  }
}

const LINK_LABELS: Record<ProjectLinkKind, string> = {
  live: 'Visit live site',
  behance: 'View on Behance',
  github: 'View on GitHub',
}

const fromShowcase = (image: ShowcaseImage): ProjectMedia => ({
  kind: VIDEO_PATTERN.test(image.src) ? 'video' : 'image',
  src: image.src,
  srcSet: image.srcSet,
  alt: image.alt,
  caption: image.caption ?? null,
  width: image.width,
  height: image.height,
  device: image.device,
})

function toDetail(row: DetailRow): ProjectDetail | null {
  if (!row.slug || !row.title) return null
  const showcase = SHOWCASES[row.slug]
  const copy = showcase?.copy ?? {}
  const title = row.title.trim()

  const remote = [...(row.project_images ?? [])]
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .filter((image) => image.image_url && !showcase?.excludeRemoteMedia?.includes(fileName(image.image_url)))
    .map((image) => toMedia(image.image_url, clean(image.alt_text) ?? `${title} screen`))
  const local = (showcase?.gallery ?? []).map(fromShowcase)
  const cover =
    toMedia(row.thumbnail_url, `${title} cover`) ?? (showcase?.cover ? fromShowcase(showcase.cover) : null)
  const stage = showcase?.stage ?? null
  const hero =
    stage?.type === 'mockup'
      ? fromShowcase(stage.image)
      : (toMedia(row.image, `${title} preview`) ?? (showcase?.preview ? fromShowcase(showcase.preview) : null))

  const remoteTools = (row.project_tools ?? [])
    .map((entry) => entry.tools)
    .filter((tool): tool is { name: string; tool_type: string | null } => Boolean(tool?.name))
    .map((tool) => ({ name: tool.name, kind: clean(tool.tool_type) }))
  const tools = remoteTools.length > 0 ? remoteTools : (copy.tools ?? []).map((name) => ({ name, kind: null }))

  const remoteLinks = (
    [
      ['live', row.live_url],
      ['behance', row.behance_url],
      ['github', row.github_url],
    ] as const
  )
    .map(([kind, url]) => (clean(url) ? { kind, label: LINK_LABELS[kind], url: clean(url) as string } : null))
    .filter((link): link is ProjectLink => link !== null)
  const links = [
    ...remoteLinks,
    ...(showcase?.links ?? [])
      .filter((link) => !remoteLinks.some((item) => item.kind === link.kind))
      .map((link) => ({ ...link, label: LINK_LABELS[link.kind] })),
  ]

  const caseStudies = row.project_case_studies
  const hasCaseStudy = Array.isArray(caseStudies) ? caseStudies.length > 0 : Boolean(caseStudies)
  const year = row.project_date ? new Date(row.project_date).getFullYear() : null
  const contributions = splitList(row.contributions)
  const deliverables = splitList(row.deliverables)
  const seen = new Set<string>()
  const gallery = [cover, ...remote, ...local].filter((item): item is ProjectMedia => {
    if (!item || seen.has(item.src)) return false
    seen.add(item.src)
    return true
  })

  return {
    id: row.id,
    slug: row.slug,
    title,
    category: row.categories,
    projectType: clean(row.project_type),
    tags: toTags(row.categories?.name ?? null, row.project_type),
    summary: clean(row.short_description) ?? copy.summary ?? null,
    description: clean(row.description) ?? copy.description ?? null,
    objectives: clean(row.objectives) ?? copy.objectives ?? null,
    audience: clean(row.target_audience) ?? copy.audience ?? null,
    role: clean(row.project_role) ?? copy.role ?? null,
    contributions: contributions.length > 0 ? contributions : (copy.contributions ?? []),
    outcome: clean(row.outcomes) ?? copy.outcome ?? null,
    deliverables: deliverables.length > 0 ? deliverables : (copy.deliverables ?? []),
    year: Number.isFinite(year) ? year : null,
    duration: clean(row.duration) ?? copy.duration ?? null,
    tools,
    hero,
    stage,
    cover,
    gallery,
    features: showcase?.features ?? [],
    links,
    hasCaseStudy,
    blocks: showcase?.blocks ?? [],
  }
}

function localDetail(slug: string): ProjectDetail | null {
  const project = localProject(slug)
  if (!project) return null
  return toDetail({
    id: project.id,
    slug: project.slug,
    title: project.title,
    project_type: project.projectType,
    short_description: null,
    description: null,
    objectives: null,
    target_audience: null,
    project_role: null,
    contributions: null,
    outcomes: null,
    deliverables: null,
    project_date: null,
    duration: null,
    image: null,
    thumbnail_url: null,
    live_url: null,
    behance_url: null,
    github_url: null,
    categories: project.category,
    project_images: [],
    project_tools: [],
    project_case_studies: null,
  })
}

export async function fetchProjectDetail(slug: string, signal?: AbortSignal): Promise<ProjectDetail | null> {
  if (!isPublicProject(slug)) return null
  const supabase = await getSupabaseClient()
  let query = supabase.from('projects').select(DETAIL_COLUMNS).eq('slug', slug).eq('status', 'Published')
  if (signal) query = query.abortSignal(signal)

  const { data, error } = await query.returns<DetailRow[]>().maybeSingle()
  if (error) throw new Error(`Could not load the project: ${error.message}`)
  return data ? toDetail(data) : localDetail(slug)
}
