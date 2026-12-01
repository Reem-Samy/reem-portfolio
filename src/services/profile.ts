import { getSupabaseClient } from './supabase/client'

/**
 * Reem's contact details from Supabase: the email from `public.site_profile`
 * and the social profiles from `public.social_links` (both publicly readable).
 */
export interface ContactLinks {
  /** Contact email, or null while it isn't set in the profile. */
  email: string | null
  linkedin: string | null
  behance: string | null
  github: string | null
}

interface SocialLinkRow {
  platform: string | null
  url: string | null
}

/** Social link URL for a platform (matched case-insensitively), when one is set. */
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
