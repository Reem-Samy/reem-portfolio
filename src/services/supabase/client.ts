import type { SupabaseClient } from '@supabase/supabase-js'
import { env } from '../../config/env'

let client: Promise<SupabaseClient> | undefined

export function getSupabaseClient(): Promise<SupabaseClient> {
  if (client) {
    return client
  }

  const { supabaseUrl, supabasePublishableKey } = env

  if (!supabaseUrl || !supabasePublishableKey) {
    return Promise.reject(
      new Error(
        'Supabase is not configured. Copy .env.example to .env.local and set ' +
          'VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.',
      ),
    )
  }

  client = import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(supabaseUrl, supabasePublishableKey),
  )
  return client
}
