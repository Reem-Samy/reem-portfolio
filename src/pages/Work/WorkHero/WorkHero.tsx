import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import type { ProjectListing } from '../../../services/projects'
import { ScreenFrame } from '../ScreenFrame/ScreenFrame'
import { createTornado } from './tornado'
import styles from './WorkHero.module.css'

gsap.registerPlugin(ScrollTrigger)

/** Screens on the helix (the reference uses ~30; the project images repeat around it). */
const SCREEN_COUNT = 24

interface Screen {
  key: string
  src: string
  shape: 'landscape' | 'portrait'
}

/**
 * The screens, in helix order: each project's landscape image, then its
 * portrait cover, project after project, repeated until the helix is full.
 */
function buildScreens(projects: ProjectListing[]): Screen[] {
  const images: Omit<Screen, 'key'>[] = []
  for (const project of projects) {
    if (project.previewUrl) images.push({ src: project.previewUrl, shape: 'landscape' })
    if (project.coverUrl) images.push({ src: project.coverUrl, shape: 'portrait' })
  }
  if (images.length === 0) return []
  return Array.from({ length: SCREEN_COUNT }, (_, index) => ({
    ...images[index % images.length],
    key: String(index),
  }))
}

/**
 * The heading block, drawn in two layers that line up exactly: in the 3D
 * stage only the heading shows (screens turning in front of it pass over
 * it), and on the flat layer above only the label and the text show (so
 * they stay legible). Each layer keeps the other's parts as invisible
 * placeholders, so both lay out the same.
 */
function TitleBlock({ layer }: { layer: 'depth' | 'flat' }) {
  const depth = layer === 'depth'
  return (
    <div className={styles.content} data-hero="content">
      <div
        data-hero={depth ? undefined : 'label'}
        className={depth ? styles.placeholder : undefined}
        aria-hidden={depth || undefined}
      >
        <SectionLabel className={styles.label}>MY PORTFOLIO</SectionLabel>
      </div>
      {depth ? (
        <h1 id="work-title" className={styles.heading}>
          <span className={styles.lineMask}>
            <span className={styles.line} data-hero="line">
              Selected
            </span>
          </span>{' '}
          <span className={styles.lineMask}>
            <span className={`${styles.line} text-accent`} data-hero="line">
              Work.
            </span>
          </span>
        </h1>
      ) : (
        <p className={`${styles.heading} ${styles.placeholder}`} aria-hidden="true">
          <span className={styles.lineMask}>Selected</span> <span className={styles.lineMask}>Work.</span>
        </p>
      )}
      <p
        className={depth ? `${styles.text} ${styles.placeholder}` : styles.text}
        data-hero={depth ? undefined : 'text'}
        aria-hidden={depth || undefined}
      >
        A collection of digital experiences, creative ideas, and visual identities across design and development.
      </p>
    </div>
  )
}

interface WorkHeroProps {
  /** Published projects (empty while they load): their images build the helix. */
  projects: ProjectListing[]
  /** True once the page is showing (the preloader has started lifting). */
  revealed: boolean
}

/**
 * Work page hero (reference: weflash.studio/projekte): MY PORTFOLIO, the
 * oversized SELECTED WORK. heading and one line of text, in the middle of a
 * slowly turning helix of project screens (see tornado.ts).
 *
 * Entrance (once the page is revealed): the label wipes in, the heading
 * rises line by line and the screens wind in, fast at first, settling into
 * the idle turn. Scrolling (reversible): the hero holds in place (sticky)
 * while the project grid slides up over it; the helix turns with the scroll,
 * the heading drifts up and fades, and the screens dim. Reduced motion: the
 * helix stands still and everything is shown at once.
 */
export function WorkHero({ projects, revealed }: WorkHeroProps) {
  const rootRef = useRef<HTMLElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const screens = useMemo(() => buildScreens(projects), [projects])
  const hasScreens = screens.length > 0
  // Identifies the helix's images, so a background refresh of the same projects doesn't rebuild it.
  const screensKey = screens.map((screen) => screen.src).join('|')

  // Heading entrance and the scroll-out (independent of the screens, which may still be loading).
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || !revealed) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-hero="${name}"]`, root)
      gsap
        .timeline({ defaults: { ease: 'power4.out' } })
        .fromTo(
          q('label'),
          { autoAlpha: 0, clipPath: 'inset(0% 100% 0% 0%)' },
          { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9 },
          0.1,
        )
        .fromTo(q('line'), { yPercent: 108 }, { yPercent: 0, duration: 1.2, stagger: 0.12 }, 0.2)
        .fromTo(q('text'), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out' }, 0.6)

      // Scrolled away: the hero holds (a pin without added spacing) while the grid slides
      // over it; the heading drifts up and fades out and the screens dim.
      gsap
        .timeline({
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom top',
            pin: true,
            pinSpacing: false,
            scrub: true,
          },
        })
        .to(q('content'), { yPercent: -18, autoAlpha: 0, ease: 'none', duration: 0.55 }, 0)
        .to(q('stage'), { opacity: 0.3, ease: 'none', duration: 1 }, 0)
    })
    return () => mm.revert()
  }, [revealed])

  // The helix (once the images are known and the page is showing).
  useLayoutEffect(() => {
    const root = rootRef.current
    const list = listRef.current
    const title = titleRef.current
    if (!root || !list || !title || !revealed) return
    const items = gsap.utils.toArray<HTMLElement>('[data-hero="screen"]', list)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const tornado = createTornado({ root, list, title, items, reduceMotion })
    tornado.enter()
    return () => {
      tornado.destroy()
    }
  }, [revealed, screensKey])

  return (
    // The holder keeps the pinned hero's spacer out of the page's own markup.
    <div className={styles.holder}>
      <section ref={rootRef} className={styles.hero} aria-labelledby="work-title">
        <div className={styles.stage} data-hero="stage">
          <div ref={listRef} className={styles.list}>
            <div ref={titleRef} className={styles.title}>
              <TitleBlock layer="depth" />
            </div>

            {hasScreens &&
              screens.map((screen) => (
                <div
                  key={screen.key}
                  className={styles.screen}
                  data-shape={screen.shape}
                  data-hero="screen"
                  aria-hidden="true"
                >
                  <ScreenFrame src={screen.src} shape={screen.shape} loading="eager" />
                  <span className={styles.shade} data-shade />
                </div>
              ))}
          </div>
          {/* The label and the line of text stay on top, so a passing screen never covers them. */}
          <div className={styles.overlay}>
            <div className={styles.title}>
              <TitleBlock layer="flat" />
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
