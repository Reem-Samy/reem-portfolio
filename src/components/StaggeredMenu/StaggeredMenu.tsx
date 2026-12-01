import { gsap } from 'gsap'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { NavLink } from 'react-router'
import { setScrollLocked } from '../../hooks/useSmoothScroll'
import styles from './StaggeredMenu.module.css'

export interface StaggeredMenuItem {
  label: string
  to: string
  /** Match the route exactly (for the home link). */
  end?: boolean
}

export interface StaggeredMenuSocial {
  label: string
  href: string
  external?: boolean
}

interface StaggeredMenuProps {
  id: string
  open: boolean
  onClose: () => void
  items: readonly StaggeredMenuItem[]
  socials?: StaggeredMenuSocial[]
}

/**
 * Full-screen mobile menu adapted from React Bits "Staggered Menu"
 * (reactbits.dev/components/staggered-menu, MIT + Commons Clause — see
 * THIRD_PARTY_NOTICES.md).
 *
 * Kept from the original: the coloured pre-layers sweeping in one after
 * another, the panel sliding in after them, the menu items rising into place
 * with a slight rotation in a stagger, the numbering fading in, the socials
 * following, and the quick reverse sweep on close.
 *
 * Adapted: it is opened by the site header's own menu button (no built-in
 * toggle or logo), links are React Router links that close the menu, page
 * scrolling (including Lenis) is locked while it is open, and it is styled
 * in the portfolio's night, violet and gold.
 */
export function StaggeredMenu({ id, open, onClose, items, socials = [] }: StaggeredMenuProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  const layersRef = useRef<HTMLDivElement>(null)
  const timelineRef = useRef<gsap.core.Timeline | gsap.core.Tween | null>(null)
  const wasOpen = useRef(false)

  useLayoutEffect(() => {
    const wrapper = wrapperRef.current
    const panel = panelRef.current
    const layers = layersRef.current ? gsap.utils.toArray<HTMLElement>('[data-layer]', layersRef.current) : []
    if (!wrapper || !panel) return
    const sheets = [...layers, panel]
    const labels = gsap.utils.toArray<HTMLElement>('[data-menu-label]', panel)
    const numbered = gsap.utils.toArray<HTMLElement>('[data-menu-item]', panel)
    const socialTitle = panel.querySelector<HTMLElement>('[data-menu-social-title]')
    const socialLinks = gsap.utils.toArray<HTMLElement>('[data-menu-social]', panel)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    /** The closed state: sheets off screen to the right, items ready to rise, overlay hidden. */
    const resetClosed = () => {
      // Clearing first drops any transform GSAP had cached, so nothing stale can offset the sheets.
      gsap.set(sheets, { clearProps: 'transform' })
      gsap.set(sheets, { xPercent: 100, x: 0 })
      gsap.set(labels, { yPercent: 140, rotate: 10 })
      gsap.set(numbered, { '--menu-num-opacity': 0 })
      if (socialTitle) gsap.set(socialTitle, { opacity: 0 })
      gsap.set(socialLinks, { y: 25, opacity: 0 })
      gsap.set(wrapper, { visibility: 'hidden' })
    }

    if (!open) {
      if (!wasOpen.current) {
        // First render (or still closed): just make sure the closed state is in place.
        timelineRef.current?.kill()
        resetClosed()
        return
      }
      wasOpen.current = false
      timelineRef.current?.kill()
      // React Bits close: every sheet sweeps back out together.
      timelineRef.current = gsap.to(sheets, {
        xPercent: 100,
        x: 0,
        duration: reduce ? 0 : 0.32,
        ease: 'power3.in',
        overwrite: 'auto',
        onComplete: resetClosed,
      })
      setScrollLocked(false)
      return
    }

    wasOpen.current = true
    timelineRef.current?.kill()
    resetClosed()
    gsap.set(wrapper, { visibility: 'visible' })
    wrapper.scrollTop = 0
    wrapper.scrollLeft = 0

    // React Bits open: layers 0.07s apart, the panel 0.08s after the last layer, items rising from 15% in.
    const timeline = gsap.timeline()
    layers.forEach((layer, index) => {
      timeline.fromTo(
        layer,
        { xPercent: 100, x: 0 },
        { xPercent: 0, x: 0, duration: 0.5, ease: 'power4.out' },
        index * 0.07,
      )
    })
    const panelAt = layers.length ? (layers.length - 1) * 0.07 + 0.08 : 0
    const panelDuration = 0.65
    timeline.fromTo(
      panel,
      { xPercent: 100, x: 0 },
      { xPercent: 0, x: 0, duration: panelDuration, ease: 'power4.out' },
      panelAt,
    )
    const itemsAt = panelAt + panelDuration * 0.15
    timeline.to(
      labels,
      { yPercent: 0, rotate: 0, duration: 1, ease: 'power4.out', stagger: { each: 0.1, from: 'start' } },
      itemsAt,
    )
    timeline.to(
      numbered,
      { '--menu-num-opacity': 1, duration: 0.6, ease: 'power2.out', stagger: { each: 0.08, from: 'start' } },
      itemsAt + 0.1,
    )
    const socialsAt = panelAt + panelDuration * 0.4
    if (socialTitle) timeline.to(socialTitle, { opacity: 1, duration: 0.5, ease: 'power2.out' }, socialsAt)
    timeline.to(
      socialLinks,
      { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', stagger: { each: 0.08, from: 'start' } },
      socialsAt + 0.04,
    )
    // Keyboard focus moves into the menu once the panel is in place (focusing earlier could scroll it).
    timeline.call(
      () => {
        panel.querySelector<HTMLElement>('a')?.focus({ preventScroll: true })
        wrapper.scrollLeft = 0
      },
      undefined,
      panelAt + panelDuration * 0.6,
    )
    if (reduce) timeline.progress(1)
    timelineRef.current = timeline
    setScrollLocked(true)
  }, [open])

  // Never leave the page locked if the menu unmounts while open.
  useEffect(() => () => setScrollLocked(false), [])

  return createPortal(
    <div ref={wrapperRef} className={styles.wrapper} data-open={open || undefined}>
      <div ref={layersRef} className={styles.layers} aria-hidden="true">
        <div className={styles.layer} data-layer="" />
        <div className={styles.layer} data-layer="" />
      </div>
      <aside id={id} ref={panelRef} className={styles.panel} aria-label="Menu" inert={!open || undefined}>
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.to} className={styles.itemWrap}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) => [styles.item, isActive ? styles.active : ''].join(' ')}
                onClick={onClose}
                data-menu-item=""
              >
                <span className={styles.label} data-menu-label="">
                  {item.label}
                </span>
              </NavLink>
            </li>
          ))}
        </ul>

        {socials.length > 0 && (
          <div className={styles.socials}>
            <p className={styles.socialsTitle} data-menu-social-title="">
              Socials
            </p>
            <ul className={styles.socialsList}>
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    className={styles.socialLink}
                    href={social.href}
                    data-menu-social=""
                    {...(social.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>,
    document.body,
  )
}
