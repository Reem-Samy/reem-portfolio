export interface SentDetails {
  name: string
  firstName: string
  email: string
  service: string
  timeline: string | null
  sentAt: string
}

export function isSentDetails(value: unknown): value is SentDetails {
  if (!value || typeof value !== 'object') return false
  const details = value as Record<string, unknown>
  return (
    typeof details.name === 'string' &&
    typeof details.firstName === 'string' &&
    typeof details.email === 'string' &&
    typeof details.service === 'string' &&
    typeof details.sentAt === 'string' &&
    (details.timeline === null || typeof details.timeline === 'string')
  )
}

export const PREVIEW_DETAILS: SentDetails = {
  name: 'Jane Doe',
  firstName: 'Jane',
  email: 'jane@company.com',
  service: 'UI/UX Design',
  timeline: 'Within a month',
  sentAt: new Date().toISOString(),
}

export function formatSentAt(iso: string) {
  const date = new Date(iso)
  const day = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  return `${day} · ${time}`
}
