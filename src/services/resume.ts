import { RESUME, type ResumeData } from '../data/resume'
import { getSupabaseClient } from './supabase/client'

export interface ResumeRemote {
  fullName: string | null
  title: string | null
  shortBio: string | null
  bio: string | null
  email: string | null
  phone: string | null
  location: string | null
  yearsExperience: number | null
  projectsCompleted: number | null
  happyClients: number | null
  tools: { name: string; kind: string | null }[]
  socials: { platform: string; url: string }[]
  publishedProjects: number | null
}

interface ProfileRow {
  full_name: string | null
  professional_title: string | null
  short_bio: string | null
  bio: string | null
  email: string | null
  phone: string | null
  location: string | null
  years_experience: number | null
  projects_completed: number | null
  happy_clients: number | null
}

const clean = (value: string | null | undefined) => value?.trim() || null

export async function fetchResumeRemote(signal?: AbortSignal): Promise<ResumeRemote> {
  const supabase = await getSupabaseClient()
  let profileQuery = supabase
    .from('site_profile')
    .select(
      'full_name, professional_title, short_bio, bio, email, phone, location, years_experience, projects_completed, happy_clients',
    )
    .order('id', { ascending: true })
    .limit(1)
  let toolsQuery = supabase.from('tools').select('name, tool_type').order('tool_id', { ascending: true })
  let linksQuery = supabase.from('social_links').select('platform, url').order('sort_order', { ascending: true })
  let projectsQuery = supabase.from('projects').select('id', { count: 'exact', head: true }).eq('status', 'Published')
  if (signal) {
    profileQuery = profileQuery.abortSignal(signal)
    toolsQuery = toolsQuery.abortSignal(signal)
    linksQuery = linksQuery.abortSignal(signal)
    projectsQuery = projectsQuery.abortSignal(signal)
  }

  const [profile, tools, links, projects] = await Promise.all([
    profileQuery.returns<ProfileRow[]>(),
    toolsQuery.returns<{ name: string | null; tool_type: string | null }[]>(),
    linksQuery.returns<{ platform: string | null; url: string | null }[]>(),
    projectsQuery,
  ])
  if (profile.error) throw new Error(`Could not load the profile: ${profile.error.message}`)
  if (tools.error) throw new Error(`Could not load the tools: ${tools.error.message}`)
  if (links.error) throw new Error(`Could not load the social links: ${links.error.message}`)

  const row = profile.data?.[0]
  return {
    fullName: clean(row?.full_name),
    title: clean(row?.professional_title),
    shortBio: clean(row?.short_bio),
    bio: clean(row?.bio),
    email: clean(row?.email),
    phone: clean(row?.phone),
    location: clean(row?.location),
    yearsExperience: row?.years_experience ?? null,
    projectsCompleted: row?.projects_completed ?? null,
    happyClients: row?.happy_clients ?? null,
    tools: (tools.data ?? []).flatMap((tool) => {
      const name = clean(tool.name)
      return name ? [{ name, kind: clean(tool.tool_type) }] : []
    }),
    socials: (links.data ?? []).flatMap((link) => {
      const platform = clean(link.platform)
      const url = clean(link.url)
      return platform && url ? [{ platform, url }] : []
    }),
    publishedProjects: projects.error ? null : (projects.count ?? null),
  }
}

const atLeast = (count: number) => (count >= 10 ? Math.floor(count / 5) * 5 : count)

export function buildResume(remote: ResumeRemote | null): ResumeData {
  if (!remote) return RESUME

  const published = remote.publishedProjects
  const projects =
    remote.projectsCompleted !== null
      ? { value: remote.projectsCompleted, suffix: '+' }
      : published !== null && published > 0
        ? { value: atLeast(published), suffix: published >= 10 ? '+' : '' }
        : null
  const overrides: Record<string, { value: number; suffix: string } | null> = {
    'Years of experience': remote.yearsExperience !== null ? { value: remote.yearsExperience, suffix: '+' } : null,
    'Projects completed': projects,
    'Happy clients': remote.happyClients !== null ? { value: remote.happyClients, suffix: '+' } : null,
  }
  const stats = RESUME.stats.map((item) => ({ ...item, ...(overrides[item.label] ?? {}) }))

  const tools = remote.tools.length > 0 ? remote.tools : RESUME.tools

  return {
    ...RESUME,
    fullName: remote.fullName ?? RESUME.fullName,
    title: remote.title ?? RESUME.title,
    bio:
      remote.shortBio || remote.bio
        ? [remote.shortBio ?? RESUME.bio[0], ...(remote.bio?.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean) ?? RESUME.bio.slice(1))]
        : RESUME.bio,
    contact: {
      email: remote.email ?? RESUME.contact.email,
      phone: remote.phone ?? RESUME.contact.phone,
      location: remote.location ?? RESUME.contact.location,
    },
    tools,
    stats,
    socials: remote.socials.length > 0 ? remote.socials : RESUME.socials,
  }
}
