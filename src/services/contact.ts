import { getSupabaseClient } from './supabase/client'

/**
 * Contact form submissions (`public.contact_messages`). Visitors may only
 * insert (Row Level Security: new rows must be "Unread", which is the
 * column default); nothing is read back, so the insert asks for no
 * returned row.
 *
 * The table has columns for the sender's name and email, the project type
 * and the message. The form's optional details (company, phone, budget,
 * timeline) are added to the message text under a short heading, so
 * nothing the visitor wrote is lost and the table stays as it is.
 *
 * Attachments: there is no private storage bucket for client files yet,
 * so files are not uploaded (`ATTACHMENT_UPLOADS_ENABLED`). The form still
 * lets a visitor pick a file and says plainly that it won't be sent; the
 * message records only the file's name so Reem can ask for it.
 */

/** Whether attached files are uploaded with the message (needs a private Storage bucket; see above). */
export const ATTACHMENT_UPLOADS_ENABLED = false

/** Column limits of `public.contact_messages`. */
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
  /** A file the visitor picked (not uploaded while uploads are off). */
  attachment?: { name: string; size: number } | null
}

const formatSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`

/** The message as stored: the visitor's text, then the optional details they gave. */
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

/** Sends a message. Resolves once Supabase has stored it; rejects with a readable error otherwise. */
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
