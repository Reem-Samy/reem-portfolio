import { getSupabaseClient } from './supabase/client'

/**
 * Services page content from Supabase: the services Reem offers
 * (`public.services`, each with its deliverables; publicly readable).
 */

export interface Service {
  id: number
  title: string
  description: string | null
  /** What the service includes (e.g. "Wireframes & User Flows"). */
  deliverables: string[]
}

export interface ServicesContent {
  services: Service[]
}

interface ServiceRow {
  id: number
  title: string | null
  description: string | null
  deliverables: string[] | null
}

const clean = (value: string | null) => value?.trim() || null

export async function fetchServicesContent(signal?: AbortSignal): Promise<ServicesContent> {
  const supabase = await getSupabaseClient()
  let servicesQuery = supabase
    .from('services')
    .select('id, title, description, deliverables')
    .order('sort_order', { ascending: true })
    .order('id', { ascending: true })
  if (signal) servicesQuery = servicesQuery.abortSignal(signal)

  const services = await servicesQuery.returns<ServiceRow[]>()
  if (services.error) throw new Error(`Could not load the services: ${services.error.message}`)

  return {
    services: (services.data ?? []).flatMap((row) => {
      const title = clean(row.title)
      if (!title) return []
      return [
        {
          id: row.id,
          title,
          description: clean(row.description),
          deliverables: (row.deliverables ?? []).map((item) => item.trim()).filter(Boolean),
        },
      ]
    }),
  }
}

/** Every deliverable across the services, once each, in the order they first appear. */
export const allDeliverables = (services: Service[]) => [
  ...new Set(services.flatMap((service) => service.deliverables)),
]
