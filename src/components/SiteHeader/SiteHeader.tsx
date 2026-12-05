import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { Link, NavLink, useLocation } from "react-router";
import { NAV_ITEMS, ROUTES } from "../../config/navigation";
import { useAsyncData } from "../../hooks/useAsyncData";
import { setScrollLocked } from "../../hooks/useSmoothScroll";
import { fetchContactLinks } from "../../services/profile";
import { BrandLogo } from "../BrandLogo/BrandLogo";
import styles from "./SiteHeader.module.css";

interface SiteHeaderProps {
  /** Plays the entrance once the preloader starts lifting. */
  revealed: boolean;
}

/** Scroll distance after which the bar turns into a frosted glass pill. */
const PILL_AFTER_PX = 24;
/** Matches the mobile breakpoint in the CSS (reference: torquestudio.es switches at 880px). */
const MOBILE_QUERY = "(max-width: 880px)";

interface DropPosition {
  x: number;
  width: number;
}

/** Up-right arrow used in the CTA's arrow swap. */
function Arrow() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <path d="M7 17 17 7M8.5 7H17v8.5" strokeLinecap="square" />
    </svg>
  );
}

/**
 * The site's single fixed header (reference: torquestudio.es).
 *
 * Desktop: REEM logo on the left, the page links in the centre, LET'S TALK on
 * the right. At the top of a page the bar is transparent; once scrolled it
 * becomes a frosted glass pill. A glass "drop" slides under the hovered or
 * focused link, the current page gets a thin underline, and the CTA fills
 * white with an arrow swap.
 *
 * ≤ 880px: the links fold into a burger that morphs into a cross and drops a
 * full-screen panel with large numbered links, the CTA and (when set in
 * Supabase) the contact and social links. Escape, a link, a route change or
 * growing to desktop closes it; page scrolling is locked while it is open.
 *
 * The height is exposed as `--site-header-h` so sections keep clear of it.
 */
export function SiteHeader({ revealed }: SiteHeaderProps) {
  const { pathname } = useLocation();
  const [isPill, setIsPill] = useState(false);
  // The menu belongs to the page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const isOpen = openOn === pathname;
  const [drop, setDrop] = useState<DropPosition | null>(null);
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const contact = useAsyncData(fetchContactLinks, "contact-links");
  const socials =
    contact.status === "ready"
      ? [
          { label: "LinkedIn", href: contact.data.linkedin },
          { label: "Behance", href: contact.data.behance },
          { label: "GitHub", href: contact.data.github },
        ].filter((item): item is { label: string; href: string } =>
          Boolean(item.href),
        )
      : [];
  const email = contact.status === "ready" ? contact.data.email : null;

  // Glass pill once the page has scrolled (rAF-throttled; Lenis drives the native scroll position).
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setIsPill(window.scrollY > PILL_AFTER_PX);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const close = useCallback((returnFocus: boolean) => {
    setOpenOn(null);
    if (returnFocus) toggleRef.current?.focus();
  }, []);

  // While open: lock scrolling, focus the first link, close on Escape, keep Tab inside the header.
  useEffect(() => {
    if (!isOpen) return;
    setScrollLocked(true);
    panelRef.current
      ?.querySelector<HTMLElement>("a")
      ?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close(true);
        return;
      }
      if (event.key !== "Tab") return;
      const focusables = [
        toggleRef.current,
        ...(panelRef.current?.querySelectorAll<HTMLElement>("a, button") ?? []),
      ].filter((element): element is HTMLElement => Boolean(element));
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      setScrollLocked(false);
    };
  }, [isOpen, close]);

  // Growing to the desktop layout closes the menu.
  useEffect(() => {
    const mobile = window.matchMedia(MOBILE_QUERY);
    const onChange = () => !mobile.matches && setOpenOn(null);
    mobile.addEventListener("change", onChange);
    return () => mobile.removeEventListener("change", onChange);
  }, []);

  // Glass drop: follows the hovered or focused link, relative to the link row.
  const moveDropTo = (target: HTMLElement) => {
    const row = target.closest<HTMLElement>(`.${styles.linkRow}`);
    if (!row) return;
    const rowBox = row.getBoundingClientRect();
    const box = target.getBoundingClientRect();
    setDrop({ x: box.left - rowBox.left, width: box.width });
  };
  const onLinkPointerEnter = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType === "mouse") moveDropTo(event.currentTarget);
  };

  return (
    <header
      className={styles.header}
      data-pill={isPill || undefined}
      data-open={isOpen || undefined}
      data-entered={revealed || undefined}
    >
      <div className={styles.bar}>
        <Link
          to={ROUTES.home}
          className={`${styles.logoLink} ${styles.item}`}
          style={{ "--i": 0 } as CSSProperties}
          aria-label="Reem, home"
        >
          <BrandLogo className={styles.logo} decorative />
        </Link>

        <nav aria-label="Main" className={styles.desktopNav}>
          <div
            className={styles.linkRow}
            onPointerLeave={() => setDrop(null)}
            onBlur={() => setDrop(null)}
          >
            <span
              className={styles.drop}
              aria-hidden="true"
              data-visible={drop ? true : undefined}
              style={
                drop
                  ? ({
                      "--drop-x": `${drop.x}px`,
                      "--drop-w": `${drop.width}px`,
                    } as CSSProperties)
                  : undefined
              }
            />
            <ul className={styles.links}>
              {NAV_ITEMS.map((item, index) => (
                <li
                  key={item.to}
                  className={styles.item}
                  style={{ "--i": index + 1 } as CSSProperties}
                >
                  <NavLink
                    to={item.to}
                    end={item.to === ROUTES.home}
                    className={styles.link}
                    onPointerEnter={onLinkPointerEnter}
                    onFocus={(event) => moveDropTo(event.currentTarget)}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <Link
          to={ROUTES.contact}
          className={`${styles.cta} ${styles.item}`}
          style={{ "--i": NAV_ITEMS.length + 1 } as CSSProperties}
        >
          <span>Let’s talk</span>
          <span className={styles.arrow} aria-hidden="true">
            <Arrow />
            <Arrow />
          </span>
        </Link>

        <button
          ref={toggleRef}
          type="button"
          className={`${styles.toggle} ${styles.item}`}
          style={{ "--i": 1 } as CSSProperties}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => (isOpen ? close(false) : setOpenOn(pathname))}
        >
          <span className="visually-hidden">
            {isOpen ? "Close menu" : "Open menu"}
          </span>
          <span className={styles.burger} aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
      </div>

      <div
        ref={panelRef}
        id={panelId}
        className={styles.panel}
        inert={!isOpen || undefined}
      >
        <nav aria-label="Main" className={styles.panelNav}>
          <ul className={styles.panelLinks}>
            {NAV_ITEMS.map((item, index) => (
              <li key={item.to} style={{ "--i": index } as CSSProperties}>
                <NavLink
                  to={item.to}
                  end={item.to === ROUTES.home}
                  className={styles.panelLink}
                  onClick={() => close(false)}
                >
                  <span className={styles.panelIndex} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className={styles.panelLabel}>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.panelFooter}>
          <Link
            to={ROUTES.contact}
            className={styles.panelCta}
            onClick={() => close(false)}
          >
            Let’s talk
            <span className={styles.arrow} aria-hidden="true">
              <Arrow />
              <Arrow />
            </span>
          </Link>
          {(email || socials.length > 0) && (
            <ul
              className={styles.panelSocials}
              aria-label="Contact and social links"
            >
              {email && (
                <li>
                  <a className="marker" href={`mailto:${email}`}>
                    <span className="marker__label">{email}</span>
                  </a>
                </li>
              )}
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    className="marker"
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="marker__label">{social.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </header>
  );
}
