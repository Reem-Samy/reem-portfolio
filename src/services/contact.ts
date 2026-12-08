import { getSupabaseClient } from './supabase/client'

export const ATTACHMENT_UPLOADS_ENABLED = false

export const CONTACT_LIMITS = {
  name: 100,
  email: 255,
  projectType: 100,
  message: 5000,
} as const

export interface ContactSubmission {
  name: string
  email: string
  projectType: string
  message: string
  company?: string
  phone?: string
  budget?: string
  timeline?: string
  attachment?: { name: string; size: number } | null
}

const formatSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`

export function composeMessage(submission: ContactSubmission) {
  const details = [
    ['Company / brand', submission.company],
    ['Phone', submission.phone],
    ['Estimated budget', submission.budget],
    ['Timeline', submission.timeline],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]?.trim()))
  const lines = details.map(([label, value]) => `${label}: ${value.trim()}`)
  if (submission.attachment) {
    lines.push(
      `Attachment chosen but not uploaded (file uploads aren't set up yet): ${submission.attachment.name} (${formatSize(submission.attachment.size)})`,
    )
  }
  const body = submission.message.trim()
  return lines.length ? `${body}\n\n— Project details —\n${lines.join('\n')}` : body
}

export async function sendContactMessage(submission: ContactSubmission): Promise<void> {
  const supabase = await getSupabaseClient()
  const { error } = await supabase.from('contact_messages').insert({
    sender_name: submission.name.trim().slice(0, CONTACT_LIMITS.name),
    sender_email: submission.email.trim().slice(0, CONTACT_LIMITS.email),
    project_type: submission.projectType.trim().slice(0, CONTACT_LIMITS.projectType),
    message: composeMessage(submission),
  })
  if (error) throw new Error(`Could not send the message: ${error.message}`)
}
