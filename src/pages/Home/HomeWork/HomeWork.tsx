import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import {
  CircularGallery,
  type CardContext,
  type CircularGalleryHandle,
} from '../../../components/CircularGallery/CircularGallery'
import { ProjectCard } from '../../../components/ProjectCard/ProjectCard'
import { VioletButton } from '../../../components/VioletButton/VioletButton'
import { ROUTES } from '../../../config/navigation'
import { useAsyncData } from '../../../hooks/useAsyncData'
import { useRootOutletContext } from '../../../layouts/RootLayout/rootOutletContext'
import { fetchFeaturedProjects, type ProjectSummary } from '../../../services/projects'
import styles from './HomeWork.module.css'
import { ProjectPreview, type PreviewOrigin } from './ProjectPreview/ProjectPreview'
import { workLayout } from './workLayout'

gsap.registerPlugin(ScrollTrigger)

/** Entrance progress at which the gallery becomes interactive. */
const INTERACTIVE_AT = 0.98

/** Tracks an element's content box size. */
const useElementSize = (ref: React.RefObject<HTMLElement | null>) => {
  const [size, setSize] = useState(() => ({ width: window.innerWidth, height: window.innerHeight * 0.5 }))
  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) =>
      setSize({ width: Math.round(entry.contentRect.width), height: Math.round(entry.contentRect.height) }),
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return size
}

/** An element's box relative to another element. */
const relativeBox = (element: Element, container: Element): PreviewOrigin => {
  const a = element.getBoundingClientRect()
  const b = container.getBoundingClientRect()
  return { left: a.left - b.left, top: a.top - b.top, width: a.width, height: a.height }
}

interface OpenProject {
  project: ProjectSummary
  origin: PreviewOrigin
}

/**
 * Home "Selected Work": the SELECTED WORK heading with glowing gold lines, a
 * subtitle, the circular project gallery (featured projects from Supabase),
 * pagination, and VIEW ALL PROJECTS — all within one screen on desktop. The
 * fixed site header appears as this section arrives.
 *
 * Opening a project is two steps: clicking a portrait image expands its
 * landscape preview; clicking the preview opens the project page.
 *
 * Entrance (scroll-scrubbed, reversible, no pinning): heading → lines →
 * subtitle → images rising from below (centre first, neighbours outward) →
 * pagination → button; the gallery becomes interactive once settled.
 * Reduced motion shows everything in place.
 */
export function HomeWork() {
  const { setHomeHeaderVisible } = useRootOutletContext()
  const sectionRef = useRef<HTMLElement>(null)
  const areaRef = useRef<HTMLDivElement>(null)
  const galleryRef = useRef<CircularGalleryHandle>(null)
  const entranceRef = useRef(1)
  const area = useElementSize(areaRef)
  const projects = useAsyncData(fetchFeaturedProjects, 'featured-projects')
  const items = useMemo(
    () => (projects.status === 'ready' ? projects.data : []),
    [projects.status, projects.data],
  )
  const layout = useMemo(() => workLayout(area.width, area.height, items.length), [area, items.length])
  const [activeIndex, setActiveIndex] = useState(0)
  const [entered, setEntered] = useState(true)
  const [opened, setOpened] = useState<OpenProject | null>(null)

  // The gallery may mount after the entrance has started (data arrives later): hand it the progress.
  const attachGallery = useCallback((handle: CircularGalleryHandle | null) => {
    galleryRef.current = handle
    handle?.setEntrance(entranceRef.current)
  }, [])

  // Fixed site header: shown from this section onwards, hidden above it.
  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return
    // Visible whenever the page is scrolled past the start (robust at the very bottom of the page too).
    const sync = (self: ScrollTrigger) => setHomeHeaderVisible(self.scroll() >= self.start)
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top 45%',
      onEnter: () => setHomeHeaderVisible(true),
      onLeaveBack: () => setHomeHeaderVisible(false),
      onRefresh: sync,
    })
    sync(trigger)
    return () => {
      trigger.kill()
      setHomeHeaderVisible(false)
    }
  }, [setHomeHeaderVisible])

  // Scroll-driven entrance.
  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const q = (...names: string[]) =>
      names.flatMap((name) => gsap.utils.toArray<HTMLElement>(`[data-work="${name}"]`, section))

    const mm = gsap.matchMedia()
    mm.add(
      { motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)' },
      (context) => {
        const setEntrance = (value: number) => {
          entranceRef.current = value
          galleryRef.current?.setEntrance(value)
          setEntered(value >= INTERACTIVE_AT)
        }

        if (context.conditions?.reduce) {
          setEntrance(1)
          return
        }

        const state = { entrance: 0 }
        setEntrance(0)
        gsap.set(q('title', 'subtitle', 'pagination', 'cta'), { autoAlpha: 0, y: 28 })
        gsap.set(q('line'), { autoAlpha: 0, scaleX: 0 })

        gsap
          .timeline({
            defaults: { ease: 'power2.out' },
            scrollTrigger: {
              trigger: section,
              start: 'top 85%',
              end: 'top top',
              scrub: true,
              invalidateOnRefresh: true,
              onRefresh: () => setEntrance(state.entrance),
            },
          })
          // Stage 1: heading, glowing lines, subtitle.
          .to(q('title'), { autoAlpha: 1, y: 0, duration: 0.2 }, 0)
          .to(q('line'), { autoAlpha: 1, scaleX: 1, duration: 0.18, ease: 'power2.inOut' }, 0.1)
          .to(q('subtitle'), { autoAlpha: 1, y: 0, duration: 0.18 }, 0.16)
          // Stage 2: the images rise into the arc (centre first, neighbours outward).
          .to(
            state,
            { entrance: 1, duration: 0.55, ease: 'none', onUpdate: () => setEntrance(state.entrance) },
            0.26,
          )
          // Stage 3: pagination and the button.
          .to(q('pagination'), { autoAlpha: 1, y: 0, duration: 0.12 }, 0.8)
          .to(q('cta'), { autoAlpha: 1, y: 0, duration: 0.12 }, 0.88)
      },
    )

    return () => mm.revert()
  }, [])

  // Recalculate trigger positions once the gallery has its real height.
  useEffect(() => {
    ScrollTrigger.refresh()
  }, [projects.status])

  // First click: centre the project and expand its landscape preview from the clicked image.
  const openProject = useCallback(
    (project: ProjectSummary, image: HTMLElement) => {
      const areaElement = areaRef.current
      if (!areaElement) return
      galleryRef.current?.goTo(items.indexOf(project))
      setOpened({ project, origin: relativeBox(image, areaElement) })
    },
    [items],
  )

  // Where the opened project's image now sits (the preview collapses back into it).
  const returnOrigin = useCallback(() => {
    const areaElement = areaRef.current
    const cover = areaElement?.querySelector('[data-active-card] [data-cover]')
    return areaElement && cover ? relativeBox(cover, areaElement) : null
  }, [])

  const closePreview = useCallback(() => {
    setOpened(null)
    // Return keyboard focus to the centred item.
    requestAnimationFrame(() =>
      areaRef.current
        ?.querySelector<HTMLElement>('[data-active-card] button')
        ?.focus({ preventScroll: true }),
    )
  }, [])

  const renderCard = useCallback(
    (project: ProjectSummary, context: CardContext) => (
      <ProjectCard project={project} focusable={context.isActive} eager onOpen={openProject} />
    ),
    [openProject],
  )

  const style = {
    '--item-w': `${layout.itemWidth}px`,
    '--item-h': `${layout.imageHeight}px`,
    '--item-title': `${layout.titleSize}px`,
    '--item-label': `${layout.labelSize}px`,
  } as CSSProperties

  return (
    <section ref={sectionRef} className={styles.work} style={style} aria-labelledby="selected-work-title">
      <div className={styles.intro}>
        <h2 id="selected-work-title" className={styles.heading}>
          <span className={`${styles.line} ${styles.lineStart}`} data-work="line" aria-hidden="true" />
          <span data-work="title">
            SELECTED <span className="text-gradient-gold">WORK</span>
          </span>
          <span className={`${styles.line} ${styles.lineEnd}`} data-work="line" aria-hidden="true" />
        </h2>
        <p className={styles.subtitle} data-work="subtitle">
          Explore a selection of projects across UI/UX, web and digital design.
        </p>
      </div>

      <div ref={areaRef} className={styles.galleryArea}>
        {projects.status === 'ready' && items.length > 0 ? (
          <CircularGallery
            ref={attachGallery}
            className={styles.gallery}
            items={items}
            getKey={(project) => project.slug}
            getLabel={(project) => project.title}
            renderCard={renderCard}
            pose={layout.pose}
            slotWidth={layout.slotWidth}
            cardHeight={layout.cardHeight}
            range={layout.range}
            interactive={entered && !opened}
            dimmed={opened !== null}
            onActiveChange={setActiveIndex}
            ariaLabel="Selected projects. Use the arrow keys to browse; press Enter to preview a project."
          />
        ) : (
          <div className={styles.status} role="status">
            {projects.status === 'loading' && <p>Loading projects…</p>}
            {projects.status === 'error' && (
              <>
                <p>Projects couldn’t be loaded right now.</p>
                <button type="button" className={styles.retry} onClick={projects.retry}>
                  Try again
                </button>
              </>
            )}
            {projects.status === 'ready' && <p>Projects will be added soon.</p>}
          </div>
        )}

        {opened && (
          <ProjectPreview
            key={opened.project.slug}
            project={opened.project}
            origin={opened.origin}
            onClose={closePreview}
            getReturnOrigin={returnOrigin}
          />
        )}
      </div>

      {items.length > 1 && (
        <div className={styles.pagination} data-work="pagination" role="group" aria-label="Choose a project">
          {items.map((project, index) => (
            <button
              key={project.slug}
              type="button"
              className={styles.dot}
              aria-label={`Show ${project.title}`}
              aria-current={index === activeIndex || undefined}
              onClick={() => galleryRef.current?.goTo(index)}
            />
          ))}
        </div>
      )}

      <div className={styles.cta} data-work="cta">
        <VioletButton to={ROUTES.projects}>VIEW ALL PROJECTS</VioletButton>
      </div>
    </section>
  )
}
