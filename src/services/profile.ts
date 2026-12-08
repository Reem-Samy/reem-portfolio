import { getSupabaseClient } from './supabase/client'

export interface ContactLinks {
  email: string | null
  linkedin: string | null
  behance: string | null
  github: string | null
}

interface SocialLinkRow {
  platform: string | null
  url: string | null
}

const linkFor = (rows: SocialLinkRow[], platform: string) =>
  rows.find((row) => row.platform?.trim().toLowerCase() === platform)?.url?.trim() || null

export async function fetchContactLinks(signal?: AbortSignal): Promise<ContactLinks> {
  const supabase = await getSupabaseClient()
  let linksQuery = supabase
    .from('social_links')
    .select('platform, url')
    .order('sort_order', { ascending: true })
  let profileQuery = supabase.from('site_profile').select('email').order('id', { ascending: true }).limit(1)
  if (signal) {
    linksQuery = linksQuery.abortSignal(signal)
    profileQuery = profileQuery.abortSignal(signal)
  }

  const [links, profile] = await Promise.all([
    linksQuery.returns<SocialLinkRow[]>(),
    profileQuery.returns<{ email: string | null }[]>(),
  ])
  if (links.error) throw new Error(`Could not load the social links: ${links.error.message}`)
  if (profile.error) throw new Error(`Could not load the profile: ${profile.error.message}`)

  const rows = links.data ?? []
  return {
    email: profile.data?.[0]?.email?.trim() || null,
    linkedin: linkFor(rows, 'linkedin'),
    behance: linkFor(rows, 'behance'),
    github: linkFor(rows, 'github'),
  }
}

export async function fetchResumeUrl(signal?: AbortSignal): Promise<string | null> {
  const supabase = await getSupabaseClient()
  let query = supabase.from('site_profile').select('cv_url').order('id', { ascending: true }).limit(1)
  if (signal) query = query.abortSignal(signal)
  const { data, error } = await query.returns<{ cv_url: string | null }[]>()
  if (error) throw new Error(`Could not load the resume link: ${error.message}`)
  return data?.[0]?.cv_url?.trim() || null
}

export interface SocialProfile {
  platform: string
  url: string
}

export interface ContactDetails {
  email: string | null
  phone: string | null
  location: string | null
  socials: SocialProfile[]
}

export async function fetchContactDetails(signal?: AbortSignal): Promise<ContactDetails> {
  const supabase = await getSupabaseClient()
  let linksQuery = supabase
    .from('social_links')
    .select('platform, url')
    .order('sort_order', { ascending: true })
  let profileQuery = supabase
    .from('site_profile')
    .select('email, phone, location')
    .order('id', { ascending: true })
    .limit(1)
  if (signal) {
    linksQuery = linksQuery.abortSignal(signal)
    profileQuery = profileQuery.abortSignal(signal)
  }

  const [links, profile] = await Promise.all([
    linksQuery.returns<SocialLinkRow[]>(),
    profileQuery.returns<{ email: string | null; phone: string | null; location: string | null }[]>(),
  ])
  if (links.error) throw new Error(`Could not load the social links: ${links.error.message}`)
  if (profile.error) throw new Error(`Could not load the profile: ${profile.error.message}`)

  const row = profile.data?.[0]
  return {
    email: row?.email?.trim() || null,
    phone: row?.phone?.trim() || null,
    location: row?.location?.trim() || null,
    socials: (links.data ?? []).flatMap((link) => {
      const platform = link.platform?.trim()
      const url = link.url?.trim()
      return platform && url ? [{ platform, url }] : []
    }),
  }
}
