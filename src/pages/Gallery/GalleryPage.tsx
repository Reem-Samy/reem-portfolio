import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '../../config/navigation'
import { buildStation, exploreLabel, stationSummary, type ShowroomStation } from '../../data/gallery/showroom'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useRootOutletContext } from '../../layouts/RootLayout/rootOutletContext'
import { scrollToPosition, setScrollLocked } from '../../hooks/useSmoothScroll'
import { fetchPublishedProjects, type ProjectListing } from '../../services/projects'
import { supportsWebGL } from '../../utils/webgl'
import { ExploreDock } from './ExploreDock/ExploreDock'
import { GalleryFallback } from './GalleryFallback/GalleryFallback'
import { GalleryIndex } from './GalleryIndex/GalleryIndex'
import type { ExploreState, IntroPhase, SafeArea, ShowroomHandle } from './scene/showroomScene'
import { StationInfo } from './StationInfo/StationInfo'
import styles from './GalleryPage.module.css'

const DRAG_THRESHOLD = 6
const PAGE_TITLE = 'Digital Art Gallery — Reem Samy'

function toStations(projects: ProjectListing[]): ShowroomStation[] {
  return projects.flatMap((project) => {
    const description = stationSummary(project.slug) ?? project.description ?? ''
    const station = buildStation(project.slug, project.title, project.category?.name ?? project.label, description)
    return station ? [station] : []
  })
}

const compact = () => window.innerWidth < 768

function galleryArea(): SafeArea {
  const width = window.innerWidth
  const height = window.innerHeight
  if (compact()) return { left: 12, right: 12, top: 84, bottom: Math.round(height * 0.44) }
  const gutter = width < 1024 ? 32 : Math.min(84, width * 0.055)
  const info = width < 1024 ? Math.min(420, width * 0.4) : Math.min(480, width * 0.34)
  return { left: gutter + info + 40, right: 48, top: 112, bottom: 150 }
}

function exploreArea(): SafeArea {
  const height = window.innerHeight
  if (compact()) return { left: 10, right: 10, top: 150, bottom: Math.min(190, height * 0.26) }
  return { left: 72, right: 72, top: 168, bottom: 196 }
}

function wheelPixels(event: WheelEvent) {
  if (event.deltaMode === 1) return event.deltaY * 32
  if (event.deltaMode === 2) return event.deltaY * window.innerHeight
  return event.deltaY
}

const introRunning = (phase: IntroPhase | 'wait') => phase === 'title' || phase === 'travel'

export function GalleryPage() {
  const projects = useAsyncData(fetchPublishedProjects, 'gallery-projects')
  const stations = useMemo(() => (projects.status === 'ready' ? toStations(projects.data) : null), [projects])

  if (projects.status === 'error') {
    return (
      <main className={styles.page}>
        <title>{PAGE_TITLE}</title>
        <div className={styles.pending}>
          <p className={styles.veilLabel}>The showroom could not be loaded</p>
          <Link to={ROUTES.projects} className={styles.pendingLink}>
            See all projects
          </Link>
        </div>
      </main>
    )
  }

  if (!stations) {
    return (
      <main className={styles.page}>
        <title>{PAGE_TITLE}</title>
        <div className={styles.pending} aria-busy="true">
          <p className={styles.veilLabel}>Opening the showroom</p>
        </div>
      </main>
    )
  }

  return <Showroom key={stations.map((station) => station.slug).join('|')} stations={stations} />
}

function Showroom({ stations }: { stations: ShowroomStation[] }) {
  const last = stations.length - 1
  const reduced = useReducedMotion()
  const { isRevealed } = useRootOutletContext()
  const [webgl] = useState(supportsWebGL)
  const [active, setActive] = useState(0)
  const [exploring, setExploring] = useState<number | null>(null)
  const [exploreState, setExploreState] = useState<ExploreState | null>(null)
  const [indexOpen, setIndexOpen] = useState(false)
  const [loaded, setLoaded] = useState(0)
  const [ready, setReady] = useState(false)
  const [intro, setIntro] = useState<IntroPhase | 'wait'>('wait')
  const [moved, setMoved] = useState(false)
  const trackRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const handleRef = useRef<ShowroomHandle | null>(null)
  const exploreRef = useRef<HTMLButtonElement>(null)
  const exploringRef = useRef<number | null>(null)
  const introRef = useRef<IntroPhase | 'wait'>('wait')
  const activeRef = useRef(0)
  const pendingRef = useRef<number | null>(null)
  const dragRef = useRef<{ x: number; y: number; lastY: number; scroll: number; dragging: boolean; id: number; type: string } | null>(null)

  const scrollFor = useCallback(
    (index: number) => {
      const track = trackRef.current
      if (!track) return 0
      const top = track.getBoundingClientRect().top + window.scrollY
      const travel = track.offsetHeight - window.innerHeight
      return top + (travel * index) / Math.max(1, last)
    },
    [last],
  )

  const scrollForRef = useRef(scrollFor)
  useEffect(() => {
    scrollForRef.current = scrollFor
  }, [scrollFor])

  const travelTo = useCallback(
    (index: number, immediate = false) => {
      const target = Math.max(0, Math.min(last, index))
      if (introRunning(introRef.current)) {
        pendingRef.current = target
        handleRef.current?.skipIntro()
        return
      }
      scrollToPosition(scrollFor(target), immediate || reduced)
    },
    [last, reduced, scrollFor],
  )

  const markActive = useCallback((index: number) => {
    if (index === activeRef.current) return
    activeRef.current = index
    setActive(index)
  }, [])

  const openExplore = useCallback(
    (index: number) => {
      const station = stations[index]
      if (!station || !exploreLabel(station)) return
      if (introRef.current !== 'done') {
        introRef.current = 'done'
        setIntro('done')
      }
      setScrollLocked(false)
      scrollToPosition(scrollFor(index), true)
      setScrollLocked(true)
      handleRef.current?.setProgress(index)
      markActive(index)
      exploringRef.current = index
      setExploring(index)
      setExploreState(null)
      setIndexOpen(false)
      setMoved(true)
      handleRef.current?.explore(index)
    },
    [markActive, scrollFor, stations],
  )

  const closeExplore = useCallback(() => {
    if (exploringRef.current === null) return
    handleRef.current?.leave()
    exploringRef.current = null
    setExploring(null)
    setExploreState(null)
    setScrollLocked(false)
    requestAnimationFrame(() => exploreRef.current?.focus({ preventScroll: true }))
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!webgl || !canvas) return
    let disposed = false
    let handle: ShowroomHandle | null = null
    const lowPower = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches
    Promise.all([import('./scene/showroomScene'), document.fonts.ready])
      .then(([{ createShowroomScene }]) => {
        if (disposed) return
        handle = createShowroomScene(canvas, stations, {
          reduced,
          lowPower,
          galleryArea,
          exploreArea,
          onLoad: (progress) => {
            if (!disposed) setLoaded(progress)
          },
          onIntro: (phase) => {
            if (disposed) return
            introRef.current = phase
            setIntro(phase)
            if (phase === 'done' && exploringRef.current === null) {
              setScrollLocked(false)
              const pending = pendingRef.current
              pendingRef.current = null
              if (pending !== null) requestAnimationFrame(() => scrollToPosition(scrollForRef.current(pending)))
            }
          },
          onExplore: (state) => {
            if (!disposed) setExploreState(state)
          },
        })
        handleRef.current = handle
        handle.setProgress(activeRef.current)
      })
      .catch(() => undefined)
    return () => {
      disposed = true
      handle?.dispose()
      handleRef.current = null
    }
  }, [reduced, stations, webgl])

  useEffect(() => {
    if (ready || loaded < 0.999 || !isRevealed) return
    const timer = window.setTimeout(
      () => {
        setReady(true)
        const atStart = window.scrollY <= scrollFor(0) + 4
        if (!atStart) {
          introRef.current = 'done'
          setIntro('done')
          handleRef.current?.skipIntro()
          return
        }
        if (!reduced) setScrollLocked(true)
        handleRef.current?.intro()
      },
      reduced ? 0 : 300,
    )
    return () => window.clearTimeout(timer)
  }, [isRevealed, loaded, ready, reduced, scrollFor])

  useEffect(() => {
    const track = trackRef.current
    if (!webgl || !track) return
    const trigger = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        if (exploringRef.current !== null) return
        const progress = self.progress * last
        handleRef.current?.setProgress(progress)
        markActive(Math.round(progress))
        if (self.progress > 0.002) setMoved(true)
      },
    })
    return () => trigger.kill()
  }, [last, markActive, webgl])

  useEffect(() => () => setScrollLocked(false), [])

  useEffect(() => {
    if (!webgl) return
    const skip = () => {
      if (introRunning(introRef.current)) handleRef.current?.skipIntro()
    }
    const onWheel = (event: WheelEvent) => {
      if (introRunning(introRef.current)) {
        event.preventDefault()
        skip()
        return
      }
      if (exploringRef.current === null) return
      const target = event.target as HTMLElement | null
      if (target?.closest('[data-lenis-prevent]')) return
      event.preventDefault()
      handleRef.current?.wheel(wheelPixels(event))
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return
      if (introRunning(introRef.current)) {
        if (event.key === 'Escape' || event.key === ' ' || event.key === 'Enter' || event.key.startsWith('Arrow')) skip()
        return
      }
      const stage = stageRef.current
      if (!stage) return
      const rect = stage.getBoundingClientRect()
      if (rect.top > window.innerHeight * 0.5 || rect.bottom < window.innerHeight * 0.5) return
      if (exploringRef.current !== null) {
        if (event.key === 'Escape') {
          event.preventDefault()
          closeExplore()
        } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          event.preventDefault()
          handleRef.current?.step(1)
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          event.preventDefault()
          handleRef.current?.step(-1)
        }
        return
      }
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
      event.preventDefault()
      travelTo(activeRef.current + (event.key === 'ArrowRight' ? 1 : -1))
      setMoved(true)
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
    }
  }, [closeExplore, travelTo, webgl])

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    if (introRunning(introRef.current)) {
      handleRef.current?.skipIntro()
      return
    }
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      lastY: event.clientY,
      scroll: window.scrollY,
      dragging: false,
      id: event.pointerId,
      type: event.pointerType,
    }
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current
    const handle = handleRef.current
    if (!stage || !handle) return
    const rect = stage.getBoundingClientRect()
    handle.nudge(((event.clientX - rect.left) / rect.width) * 2 - 1, -(((event.clientY - rect.top) / rect.height) * 2 - 1))
    const drag = dragRef.current
    const exploringNow = exploringRef.current
    if (drag && exploringNow !== null) {
      if (drag.type !== 'mouse' && stations[exploringNow].device !== 'model') {
        handle.wheel((drag.lastY - event.clientY) * 1.6)
        drag.lastY = event.clientY
        if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > DRAG_THRESHOLD) drag.dragging = true
      }
      return
    }
    if (drag && exploringNow === null) {
      const dx = event.clientX - drag.x
      if (!drag.dragging && Math.abs(dx) > DRAG_THRESHOLD && Math.abs(dx) > Math.abs(event.clientY - drag.y)) {
        drag.dragging = true
        stage.setPointerCapture(drag.id)
        stage.dataset.dragging = 'true'
      }
      if (drag.dragging) {
        const track = trackRef.current
        const perStation = track ? (track.offsetHeight - window.innerHeight) / Math.max(1, last) : 0
        const target = drag.scroll - (dx / rect.width) * perStation * 1.8
        scrollToPosition(Math.max(scrollFor(0), Math.min(scrollFor(last), target)), true)
        setMoved(true)
        return
      }
    }
    if (event.pointerType !== 'mouse') return
    if (exploringNow !== null) {
      stage.dataset.cursor = stations[exploringNow].device === 'model' ? 'Rotate' : 'Scroll'
      handle.setHover(null)
      return
    }
    const hit = handle.pick(event.clientX, event.clientY)
    handle.setHover(hit)
    const target = hit === null ? null : stations[hit]
    stage.dataset.cursor = target && exploreLabel(target) ? 'Explore' : 'Drag'
  }

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    dragRef.current = null
    const stage = stageRef.current
    if (stage) delete stage.dataset.dragging
    if (!drag || drag.dragging) return
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > DRAG_THRESHOLD) return
    if (exploringRef.current !== null) return
    const hit = handleRef.current?.pick(event.clientX, event.clientY)
    if (hit === null || hit === undefined) return
    openExplore(hit)
  }

  const onPointerLeave = () => {
    handleRef.current?.setHover(null)
    handleRef.current?.nudge(0, 0)
  }

  if (!webgl) {
    return (
      <main className={styles.page}>
        <title>{PAGE_TITLE}</title>
        <GalleryFallback stations={stations} />
      </main>
    )
  }

  const station = stations[active]
  const exploringStation = exploring === null ? null : stations[exploring]
  const settled = intro === 'done'
  const titleLetters = Array.from('Digital Art Gallery')

  return (
    <main className={styles.page} data-explore={exploring !== null}>
      <title>{PAGE_TITLE}</title>
      <section ref={trackRef} className={styles.track} style={{ '--stops': stations.length } as CSSProperties} aria-labelledby="gallery-title">
        <div className={styles.sticky}>
          <div
            ref={stageRef}
            className={styles.stage}
            data-cursor="Drag"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onPointerLeave={onPointerLeave}
          >
            <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
          </div>

          <div className={styles.veil} data-ready={ready} aria-hidden={ready}>
            <p className={styles.veilLabel}>Opening the showroom</p>
            <span className={styles.veilBar} style={{ '--loaded': loaded } as CSSProperties} />
          </div>

          <div className={styles.opening} data-visible={intro === 'title'} aria-hidden="true">
            <p className={styles.openingEyebrow}>Private showroom</p>
            <p className={styles.openingTitle}>
              {titleLetters.map((letter, index) => (
                <span key={index} className={styles.openingLetter} style={{ '--i': index } as CSSProperties}>
                  {letter === ' ' ? ' ' : letter}
                </span>
              ))}
            </p>
            <p className={styles.openingLine}>{stations.length} projects · one table</p>
          </div>

          <header className={styles.intro} data-ready={settled}>
            <p className={styles.eyebrow}>Private showroom</p>
            <h1 id="gallery-title" className={styles.heading}>
              Digital Art Gallery
            </h1>
          </header>

          <StationInfo
            station={station}
            index={active}
            total={stations.length}
            ready={settled}
            hidden={exploring !== null}
            reduced={reduced}
            exploreRef={exploreRef}
            onExplore={() => openExplore(active)}
          />

          <nav className={styles.controls} data-ready={settled} data-hidden={exploring !== null} aria-label="Showroom navigation">
            <ol className={styles.rail}>
              {stations.map((item, index) => (
                <li key={item.slug}>
                  <button
                    type="button"
                    className={styles.tick}
                    data-active={index === active}
                    aria-current={index === active ? 'true' : undefined}
                    aria-label={`${index + 1}, ${item.title}`}
                    onClick={() => {
                      setMoved(true)
                      travelTo(index)
                    }}
                  />
                </li>
              ))}
            </ol>
            <div className={styles.buttons}>
              <button type="button" className={styles.round} onClick={() => travelTo(active - 1)} disabled={active === 0} aria-label="Previous project">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button type="button" className={styles.round} onClick={() => travelTo(active + 1)} disabled={active === last} aria-label="Next project">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
              <button type="button" className={styles.indexButton} onClick={() => setIndexOpen(true)} aria-haspopup="dialog">
                <span>Index</span>
                <span className={styles.indexCount}>{String(stations.length).padStart(2, '0')}</span>
              </button>
            </div>
          </nav>

          <p className={styles.hint} data-hidden={moved || exploring !== null || !settled} aria-hidden="true">
            <span className={styles.hintLine} />
            Scroll to walk the table · Click a device to explore it
          </p>

          <button type="button" className={styles.skip} data-visible={introRunning(intro)} onClick={() => handleRef.current?.skipIntro()}>
            Skip intro
          </button>

          <ExploreDock
            station={exploringStation}
            state={exploreState}
            onBack={closeExplore}
            onStep={(direction) => handleRef.current?.step(direction)}
            onGoTo={(index) => handleRef.current?.goTo(index)}
            onView={(index) => handleRef.current?.setView(index)}
          />
        </div>
      </section>

      <GalleryIndex
        open={indexOpen}
        stations={stations}
        active={active}
        onClose={() => setIndexOpen(false)}
        onSelect={(index) => {
          setIndexOpen(false)
          setMoved(true)
          requestAnimationFrame(() => travelTo(index))
        }}
      />
    </main>
  )
}
