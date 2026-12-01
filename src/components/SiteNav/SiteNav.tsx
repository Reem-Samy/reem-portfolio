import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { NAV_ITEMS, ROUTES } from '../../config/navigation'
import { useAsyncData } from '../../hooks/useAsyncData'
import { fetchContactLinks } from '../../services/profile'
import { BrandLogo } from '../BrandLogo/BrandLogo'
import { GoldButton } from '../GoldButton/GoldButton'
import { StaggeredMenu, type StaggeredMenuSocial } from '../StaggeredMenu/StaggeredMenu'
import styles from './SiteNav.module.css'

interface SiteNavProps {
  className?: string
}

/**
 * Main site navigation (Figma "Home S4"): REEM logo, the rounded glass pill
 * with the page links, and the gold LET'S TALK button.
 *
 * Below 1024px the pill folds into a menu button that opens the same links in
 * a full-screen Staggered Menu (React Bits; proposed — the design has desktop
 * frames only).
 */
export function SiteNav({ className }: SiteNavProps) {
  const { pathname } = useLocation()
  // The menu belongs to the page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const isOpen = openOn === pathname
  const setIsOpen = (open: boolean) => setOpenOn(open ? pathname : null)
  const menuId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)

  // Contact and social links for the menu (from Supabase, as in the footer).
  const contact = useAsyncData(fetchContactLinks, 'contact-links')
  const socials = useMemo<StaggeredMenuSocial[]>(() => {
    if (contact.status !== 'ready') return []
    const { email, linkedin, behance, github } = contact.data
    return [
      email ? { label: 'Email', href: `mailto:${email}` } : null,
      linkedin ? { label: 'LinkedIn', href: linkedin, external: true } : null,
      behance ? { label: 'Behance', href: behance, external: true } : null,
      github ? { label: 'GitHub', href: github, external: true } : null,
    ].filter((item): item is StaggeredMenuSocial => item !== null)
  }, [contact.status, contact.data])

  // Growing to the desktop layout closes the menu.
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)')
    const onChange = () => desktop.matches && setOpenOn(null)
    desktop.addEventListener('change', onChange)
    return () => desktop.removeEventListener('change', onChange)
  }, [])

  // Escape closes the menu and returns focus to its button.
  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpenOn(null)
      toggleRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isOpen])

  return (
    <header className={[styles.nav, className].filter(Boolean).join(' ')}>
      <Link to={ROUTES.home} className={styles.logoLink} aria-label="Reem — home">
        <BrandLogo className={styles.logo} label="Reem" />
      </Link>

      <nav aria-label="Main" className={styles.menu}>
        <button
          ref={toggleRef}
          type="button"
          className={styles.toggle}
          aria-expanded={isOpen}
          aria-controls={menuId}
          onClick={() => setIsOpen(!isOpen)}
        >
          <span className="visually-hidden">{isOpen ? 'Close menu' : 'Open menu'}</span>
          <span className={styles.toggleIcon} data-open={isOpen || undefined} aria-hidden="true" />
        </button>

        <StaggeredMenu
          id={menuId}
          open={isOpen}
          onClose={() => setOpenOn(null)}
          items={NAV_ITEMS.map((item) => ({ label: item.label, to: item.to, end: item.to === ROUTES.home }))}
          socials={socials}
        />

        <ul className={styles.links}>
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === ROUTES.home}
                className={({ isActive }) => [styles.link, isActive ? styles.active : ''].join(' ')}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <GoldButton to={ROUTES.contact} className={styles.cta}>
        LET’S TALK
      </GoldButton>
    </header>
  )
}
