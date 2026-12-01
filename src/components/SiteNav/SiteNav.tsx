import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { NAV_ITEMS, ROUTES } from '../../config/navigation'
import { BrandLogo } from '../BrandLogo/BrandLogo'
import { GoldButton } from '../GoldButton/GoldButton'
import styles from './SiteNav.module.css'

interface SiteNavProps {
  className?: string
}

/**
 * Main site navigation (Figma "Home S4"): REEM logo, the rounded glass pill
 * with the page links, and the gold LET'S TALK button.
 *
 * Below 1024px the pill folds into a menu button that opens the same links in
 * a glass panel (proposed — the design has desktop frames only).
 */
export function SiteNav({ className }: SiteNavProps) {
  const { pathname } = useLocation()
  // The menu belongs to the page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const isOpen = openOn === pathname
  const setIsOpen = (open: boolean) => setOpenOn(open ? pathname : null)
  const menuId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)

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

        <ul id={menuId} className={styles.links} data-open={isOpen || undefined}>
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
