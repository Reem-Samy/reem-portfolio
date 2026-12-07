import type { ContactDetails } from '../../../services/profile'
import styles from './ContactCard.module.css'

interface ContactCardProps {
  /** Reem's details from Supabase; null while they load or if they couldn't be loaded. */
  details: ContactDetails | null
  loading: boolean
}

/** Diagonal arrow for the profile links. */
function Arrow() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 17 17 7M8.5 7H17v8.5" />
    </svg>
  )
}

/**
 * The card beside the form (reference: laboiteaslides.fr/contact, its info
 * card), in the brand orange. It shows only what's set in Supabase: the
 * email, phone and location from `site_profile` (each when present) and the
 * profiles from `social_links`. Nothing is made up: while a detail isn't set
 * it simply isn't shown.
 */
export function ContactCard({ details, loading }: ContactCardProps) {
  const direct = details
    ? [
        details.email && { label: 'Email', value: details.email, href: `mailto:${details.email}` },
        details.phone && { label: 'Phone', value: details.phone, href: `tel:${details.phone.replace(/[^\d+]/g, '')}` },
        details.location && { label: 'Based in', value: details.location, href: null },
      ].filter((item): item is { label: string; value: string; href: string | null } => Boolean(item))
    : []
  const socials = details?.socials ?? []

  return (
    <aside className={styles.card} aria-labelledby="contact-card-title">
      <div className={styles.head}>
        <p className={styles.eyebrow}>Reem Samy</p>
        <h2 id="contact-card-title" className={styles.title}>
          Other ways to say hello
        </h2>
        <p className={styles.text}>
          The form is the best way to reach me: every message comes straight to me, with everything I need to know
          about your project.
        </p>
      </div>

      {direct.length > 0 && (
        <dl className={styles.direct}>
          {direct.map((item) => (
            <div key={item.label} className={styles.directRow}>
              <dt>{item.label}</dt>
              <dd>{item.href ? <a href={item.href}>{item.value}</a> : item.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {(loading || socials.length > 0) && (
        <div className={styles.socials}>
          <p className={styles.eyebrow} id="contact-socials">
            Find me on
          </p>
          {loading ? (
            <p className={styles.loading} role="status">
              Loading…
            </p>
          ) : (
            <ul className={styles.list} aria-labelledby="contact-socials">
              {socials.map((social) => (
                <li key={social.url}>
                  <a className={styles.link} href={social.url} target="_blank" rel="noreferrer noopener">
                    <span className={styles.linkText}>{social.platform}</span>
                    <span className={styles.visuallyHidden}> (opens in a new tab)</span>
                    <span className={styles.linkIcon}>
                      <Arrow />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </aside>
  )
}
