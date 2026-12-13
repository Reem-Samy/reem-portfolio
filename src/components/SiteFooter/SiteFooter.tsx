import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";
import { Link, useLocation } from "react-router";
import { NAV_ITEMS, ROUTES } from "../../config/navigation";
import { useAsyncData } from "../../hooks/useAsyncData";
import { scrollToTop } from "../../hooks/useSmoothScroll";
import { fetchContactLinks } from "../../services/profile";
import { fetchFeaturedProjects } from "../../services/projects";
import { BrandLogo } from "../BrandLogo/BrandLogo";
import styles from "./SiteFooter.module.css";

gsap.registerPlugin(ScrollTrigger);

const SERVICES = [
  "UI/UX Design",
  "Frontend Development",
  "Creative Content",
  "Digital Design",
] as const;
const FOOTER_PROJECTS = 4;
const UNCOVER_SHIFT = -25;

interface MarkerLinkProps {
  label: string;
  to?: string;
  href?: string;
  external?: boolean;
}

function MarkerLink({ label, to, href, external = false }: MarkerLinkProps) {
  const text = <span className="marker__label">{label}</span>;
  if (to) {
    return (
      <Link className={`marker ${styles.link}`} to={to}>
        {text}
      </Link>
    );
  }
  if (href) {
    return (
      <a
        className={`marker ${styles.link}`}
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {text}
        {external && (
          <span className="visually-hidden"> (opens in a new tab)</span>
        )}
      </a>
    );
  }
  return <span className={`${styles.link} ${styles.pending}`}>{label}</span>;
}

const LEGAL_LINKS = [
  { label: "FAQ", to: ROUTES.faq },
  { label: "Sitemap", to: ROUTES.sitemap },
  { label: "Privacy Policy", to: ROUTES.privacy },
];

export function SiteFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const contact = useAsyncData(fetchContactLinks, "contact-links");
  const projects = useAsyncData(fetchFeaturedProjects, "featured-projects");
  const links = contact.status === "ready" ? contact.data : null;
  const featured =
    projects.status === "ready" ? projects.data.slice(0, FOOTER_PROJECTS) : [];
  const year = new Date().getFullYear();

  useLayoutEffect(() => {
    const footer = footerRef.current;
    const inner = footer?.querySelector<HTMLElement>('[data-footer="inner"]');
    if (!footer || !inner) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        inner,
        { yPercent: UNCOVER_SHIFT },
        {
          yPercent: 0,
          ease: "none",
          scrollTrigger: {
            trigger: footer,
            start: "top bottom",
            end: "clamp(bottom bottom)",
            scrub: true,
            invalidateOnRefresh: true,
            refreshPriority: -10,
          },
        },
      );
    });
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(frame);
      mm.revert();
    };
  }, [pathname]);

  return (
    <footer ref={footerRef} className={styles.footer}>
      <div className={styles.inner} data-footer="inner">
        <div className={styles.groups}>
          <nav className={styles.group} aria-labelledby="footer-navigation">
            <h2 id="footer-navigation" className={styles.groupTitle}>
              Navigation
            </h2>
            <ul className={styles.list}>
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <MarkerLink label={item.label} to={item.to} />
                </li>
              ))}
            </ul>
          </nav>

          <section className={styles.group} aria-labelledby="footer-services">
            <h2 id="footer-services" className={styles.groupTitle}>
              Services
            </h2>
            <ul className={styles.list}>
              {SERVICES.map((service) => (
                <li key={service}>
                  <MarkerLink label={service} to={ROUTES.services} />
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.group} aria-labelledby="footer-portfolio">
            <h2 id="footer-portfolio" className={styles.groupTitle}>
              Portfolio
            </h2>
            <ul className={styles.list}>
              <li>
                <MarkerLink label="All projects" to={ROUTES.projects} />
              </li>
              <li>
                <MarkerLink label="Categories" to={ROUTES.categories} />
              </li>
              <li>
                <MarkerLink label="Skills & tools" to={ROUTES.skills} />
              </li>
              {featured.map((project) => (
                <li key={project.id}>
                  <MarkerLink
                    label={project.title}
                    to={ROUTES.project(project.slug)}
                  />
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.group} aria-labelledby="footer-contact">
            <h2 id="footer-contact" className={styles.groupTitle}>
              Contact
            </h2>
            <ul className={styles.list}>
              {links?.email && (
                <li>
                  <MarkerLink label={links.email} href={`mailto:${links.email}`} />
                </li>
              )}
              <li>
                <MarkerLink label="Let’s talk ↗" to={ROUTES.contact} />
              </li>
            </ul>
          </section>

          <section className={styles.group} aria-labelledby="footer-social">
            <h2 id="footer-social" className={styles.groupTitle}>
              Social
            </h2>
            <ul className={styles.list}>
              <li>
                <MarkerLink
                  label="LinkedIn"
                  href={links?.linkedin ?? undefined}
                  external
                />
              </li>
              <li>
                <MarkerLink
                  label="Behance"
                  href={links?.behance ?? undefined}
                  external
                />
              </li>
              <li>
                <MarkerLink
                  label="GitHub"
                  href={links?.github ?? undefined}
                  external
                />
              </li>
            </ul>
          </section>
        </div>

        <Link
          to={ROUTES.home}
          className={styles.wordmark}
          aria-label="Reem, home"
        >
          <BrandLogo className={styles.wordmarkLogo} decorative />
        </Link>

        <div className={styles.bottom}>
          <div className={styles.legal}>
            <p className={styles.copyright}>
              © {year} Reem Mohamed Samy. All Rights Reserved
            </p>
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`marker ${styles.legalLink}`}
                aria-current={pathname === link.to ? "page" : undefined}
              >
                <span className="marker__label">{link.label}</span>
              </Link>
            ))}
          </div>
          <button
            type="button"
            className={`marker ${styles.toTop}`}
            onClick={scrollToTop}
          >
            <span className="marker__label">Back to top ↑</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
