import { Link } from 'react-router'
import dividerLineUrl from '../../assets/images/footer/divider-line.svg'
import dividerVerticalUrl from '../../assets/images/footer/divider-vertical.svg'
import iconBehanceUrl from '../../assets/images/footer/icon-behance.svg'
import iconEmailUrl from '../../assets/images/footer/icon-email.svg'
import iconGithubUrl from '../../assets/images/footer/icon-github.svg'
import iconLinkedinUrl from '../../assets/images/footer/icon-linkedin.svg'
import rMarkUrl from '../../assets/images/footer/r-mark.webp'
import { ROUTES } from '../../config/navigation'
import { useAsyncData } from '../../hooks/useAsyncData'
import { fetchContactLinks, type ContactLinks } from '../../services/profile'
import styles from './SiteFooter.module.css'

/** Footer navigation (Figma: Home, Work, About, Contact). */
const FOOTER_LINKS = [
  { label: 'Home', to: ROUTES.home },
  { label: 'Work', to: ROUTES.projects },
  { label: 'About', to: ROUTES.about },
  { label: 'Contact', to: ROUTES.contact },
] as const

const SOCIALS: { key: keyof ContactLinks; label: string; icon: string }[] = [
  { key: 'email', label: 'Email', icon: iconEmailUrl },
  { key: 'linkedin', label: 'LinkedIn', icon: iconLinkedinUrl },
  { key: 'behance', label: 'Behance', icon: iconBehanceUrl },
  { key: 'github', label: 'GitHub', icon: iconGithubUrl },
]

/**
 * Site footer (Figma "Home S5", lower part): the R mark and a gold divider,
 * the footer navigation, the contact and social links, a faint rule and the
 * copyright line.
 *
 * Profile links come from Supabase (`social_links`, `site_profile`). Labels
 * render straight away (no layout shift) and become links once their URLs
 * load; while no email is set, Email leads to the Contact page.
 *
 * Every animatable part carries `data-footer`, so the page around it can
 * reveal it with its own scroll timeline.
 */
export function SiteFooter({ className }: { className?: string }) {
  const contact = useAsyncData(fetchContactLinks, 'contact-links')
  const links = contact.status === 'ready' ? contact.data : null
  const year = new Date().getFullYear()

  return (
    <footer className={[styles.footer, className].filter(Boolean).join(' ')}>
      <div className={styles.main}>
        <div className={styles.brand}>
          <Link to={ROUTES.home} className={styles.mark} data-footer="logo" aria-label="Reem Samy, home">
            <img src={rMarkUrl} alt="" width={360} height={305} loading="lazy" decoding="async" />
          </Link>
          <img
            className={styles.markDivider}
            src={dividerVerticalUrl}
            alt=""
            width={2}
            height={87}
            data-footer="divider"
          />
          <nav aria-label="Footer">
            <ul className={styles.nav}>
              {FOOTER_LINKS.map((item) => (
                <li key={item.label} data-footer="link">
                  <Link to={item.to} className={styles.navLink}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <ul className={styles.socials} aria-label="Contact and social profiles">
          {SOCIALS.map((social) => {
            const url = links?.[social.key] ?? null
            const content = (
              <>
                <img className={styles.icon} src={social.icon} alt="" width={42} height={42} />
                <span>{social.label}</span>
              </>
            )
            return (
              <li key={social.key} data-footer="social">
                {social.key === 'email' ? (
                  url ? (
                    <a className={styles.social} href={`mailto:${url}`}>
                      {content}
                    </a>
                  ) : (
                    <Link className={styles.social} to={ROUTES.contact}>
                      {content}
                    </Link>
                  )
                ) : url ? (
                  <a className={styles.social} href={url} target="_blank" rel="noopener noreferrer">
                    {content}
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <span className={styles.social}>{content}</span>
                )}
              </li>
            )
          })}
        </ul>
      </div>

      <img className={styles.rule} src={dividerLineUrl} alt="" width={1708} height={2} data-footer="rule" />

      <p className={styles.copyright} data-footer="copyright">
        © {year} Reem Mohamed Samy . All Rights Reserved
      </p>
    </footer>
  )
}
