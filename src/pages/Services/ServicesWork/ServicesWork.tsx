import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '../../../components/Button/Button'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { ROUTES } from '../../../config/navigation'
import { scrollToPosition } from '../../../hooks/useSmoothScroll'
import type { ProjectListing } from '../../../services/projects'
import { LEAD, STEP } from './orbitConstants'
import type { OrbitScene } from './orbitScene'
import styles from './ServicesWork.module.css'

gsap.registerPlugin(ScrollTrigger)

const HEADING_LINES = ['Made with care.', 'Built to last.']
/** The line set in the accent colour. */
const ACCENT_LINE = 1
/** Scroll (svh) per radian the ring turns while the section holds. */
const SVH_PER_RADIAN = 46
/** Easing of the ring towards the scroll / drag target, per 60fps frame. */
const FOLLOW = 0.14
const DRAG_FOLLOW = 0.12
/** Ring speed (radians a frame) at which the screens lie fully along it. */
const LEAN_SPEED = 0.02
/** One stage width of drag turns the ring this many steps. */
const DRAG_STEPS = 1.5
/** Movement (px) under which a press counts as a click. */
const CLICK_SLOP = 6

const pad = (n: number) => String(n).padStart(2, '0')
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const hasWebGL = () => 'WebGL2RenderingContext' in window || 'WebGLRenderingContext' in window

interface ServicesWorkProps {
  /** Featured, published projects with a landscape image, in display order. */
  projects: ProjectListing[]
}

/** Caption line under the title: the category, then the project's types. */
const tagLine = (project: ProjectListing) => project.tags.join(' · ')

/**
 * Selected work (reference: miscstudio.nl, "Selected work"). The section
 * holds on screen (sticky) while Reem's featured projects come round a
 * ring of curved screens standing on the heading (orbitScene.ts, Three.js):
 *
 * - The scroll turns the ring: the screens come in low on the right, pass
 *   across the front over MADE WITH CARE. / BUILT TO LAST., and leave high on the
 *   left, tipping over while the ring moves and breaking into orange dots
 *   round the sides. The ring starts and ends with every screen out of
 *   sight, so the heading opens and closes the section on its own.
 * - The caption (title, category and types, description), the counter and
 *   the View project button follow the screen at the front; they hide
 *   while no screen is there.
 * - The ring can be dragged or flicked (it settles on a screen), stepped
 *   with the arrow buttons or the arrow keys; both move the page's scroll,
 *   so ring and scroll never drift apart. The screen under the pointer
 *   comes forward and the site cursor shows EXPLORE; a click opens it.
 *
 * Reduced motion, or no WebGL: the heading and a plain grid of the projects.
 */
export function ServicesWork({ projects }: ServicesWorkProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stepRef = useRef<(direction: number) => void>(() => {})
  const navigate = useNavigate()
  const [ringWanted] = useState(() => !prefersReducedMotion() && hasWebGL())
  const [failed, setFailed] = useState(false)
  const [active, setActive] = useState(0)
  const [empty, setEmpty] = useState(true)
  const ring = ringWanted && !failed

  const count = projects.length
  const hasProjects = count > 0
  /** The whole turn while the section holds: from the first screen out of sight to the last one gone. */
  const turn = Math.max(0, count - 1) * STEP + LEAD * 2

  // The ring: built when the section is about a screen away, drawn while it is on screen.
  useLayoutEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!ring || !section || !stage || !canvas || count === 0) return

    const slugs = projects.map((project) => project.slug)
    let scene: OrbitScene | null = null
    let disposed = false
    let visible = false
    let running = false

    // Motion state: the ring's angle is the scroll position plus whatever was dragged.
    let scrollRotation = -LEAD
    let drag = 0
    let dragTarget = 0
    let rotation = -LEAD
    let lean = 0
    let hovered = -1
    let shownIndex = -1
    let shownEmpty = true
    const pointer = { x: 0, y: 0, inside: false }
    const nearest = (angle: number) => clamp(Math.round(angle / STEP), 0, count - 1)

    /** The held stretch of the section, and how far into it the page is. */
    const measure = () => {
      const rect = section.getBoundingClientRect()
      return { total: rect.height - window.innerHeight, into: -rect.top }
    }
    const readScroll = () => {
      const { total, into } = measure()
      const progress = total > 0 ? clamp(into / total, 0, 1) : 0
      scrollRotation = -LEAD + progress * turn
    }

    // The site cursor reads `data-cursor` under the pointer; when the screen under a
    // still pointer changes (the ring turned), it is told to look again.
    const setHovered = (next: number, fromPointer: boolean) => {
      if (next === hovered) return
      hovered = next
      if (next >= 0) canvas.dataset.cursor = 'explore'
      else delete canvas.dataset.cursor
      stage.toggleAttribute('data-pointing', next >= 0)
      if (!fromPointer && pointer.inside) {
        const rect = canvas.getBoundingClientRect()
        window.dispatchEvent(
          new PointerEvent('pointermove', {
            pointerType: 'mouse',
            clientX: rect.left + pointer.x,
            clientY: rect.top + pointer.y,
          }),
        )
      }
    }

    let dragging = false
    const tick = (_time: number, deltaMs: number) => {
      if (!scene) return
      const frames = clamp(deltaMs / (1000 / 60), 0.25, 4)
      readScroll()
      drag += (dragTarget - drag) * (1 - (1 - DRAG_FOLLOW) ** frames)
      const goal = scrollRotation + drag
      const before = rotation
      rotation += (goal - rotation) * (1 - (1 - FOLLOW) ** frames)
      // Tip over quickly as the ring picks up speed, straighten slowly.
      const want = clamp((rotation - before) / frames / LEAN_SPEED, -1, 1)
      const rate = Math.abs(want) > Math.abs(lean) ? 0.12 : 0.045
      lean += (want - lean) * (1 - (1 - rate) ** frames)
      if (Math.abs(lean) < 0.0005 && want === 0) lean = 0

      setHovered(!dragging && pointer.inside ? scene.pick(pointer.x, pointer.y) : -1, false)

      const index = nearest(rotation)
      const isEmpty = Math.abs(rotation - index * STEP) > STEP * 0.75
      if (index !== shownIndex) {
        shownIndex = index
        setActive(index)
      }
      if (isEmpty !== shownEmpty) {
        shownEmpty = isEmpty
        setEmpty(isEmpty)
      }

      const easedIn = scene.render(rotation, lean, hovered, frames)
      const still = Math.abs(goal - rotation) < 0.0005 && Math.abs(dragTarget - drag) < 0.0005 && lean === 0
      if ((easedIn && still && !dragging) || !visible) setRunning(false)
    }
    const setRunning = (run: boolean) => {
      if (run === running) return
      running = run
      if (run) gsap.ticker.add(tick)
      else gsap.ticker.remove(tick)
    }
    const wake = () => {
      if (scene && visible) setRunning(true)
    }

    /**
     * Turns the ring to `to` by moving the page's scroll there, so ring and
     * scroll stay together. While the section holds the page doesn't visibly
     * move, so the scroll jumps and the ring eases (the jump is handed to the
     * drag offset, which eases back to 0). Before or after the hold the page
     * must not jump: the offset alone turns the ring.
     */
    const settleTo = (to: number) => {
      const { total, into } = measure()
      if (total <= 0 || into < -1 || into > total + 1) {
        dragTarget += to - (scrollRotation + dragTarget)
        wake()
        return
      }
      const progress = clamp((to + LEAD) / turn, 0, 1)
      const goalNow = scrollRotation + drag
      scrollToPosition(window.scrollY + (progress * total - into), true)
      readScroll()
      drag = goalNow - scrollRotation
      dragTarget = 0
      wake()
    }
    stepRef.current = (direction: number) => settleTo(nearest(scrollRotation + dragTarget + direction * STEP) * STEP)

    // Input: a horizontal drag or flick turns the ring; a press without a drag on a screen opens it.
    let startX = 0
    let lastX = 0
    let lastTime = 0
    let moved = 0
    let velocity = 0
    const setPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
      pointer.inside = true
    }
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      setPointer(event)
      dragging = true
      startX = lastX = event.clientX
      lastTime = performance.now()
      moved = 0
      velocity = 0
      canvas.setPointerCapture(event.pointerId)
      stage.setAttribute('data-dragging', '')
      wake()
    }
    const onPointerMove = (event: PointerEvent) => {
      setPointer(event)
      if (dragging) {
        const dx = event.clientX - lastX
        lastX = event.clientX
        moved = Math.max(moved, Math.abs(event.clientX - startX))
        const perPx = (STEP * DRAG_STEPS) / stage.clientWidth
        dragTarget -= dx * perPx
        const now = performance.now()
        velocity = ((-dx * perPx) / Math.max(1, now - lastTime)) * 16
        lastTime = now
      } else if (scene) {
        setHovered(scene.pick(pointer.x, pointer.y), true)
      }
      wake()
    }
    const onPointerUp = (event: PointerEvent) => {
      if (!dragging) return
      dragging = false
      stage.removeAttribute('data-dragging')
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId)
      if (moved < CLICK_SLOP && scene) {
        const index = scene.pick(pointer.x, pointer.y)
        if (index >= 0) {
          void navigate(ROUTES.project(slugs[index]), { viewTransition: true })
          return
        }
      }
      // Carry a flick a little further, then settle on the nearest screen.
      if (performance.now() - lastTime < 90) dragTarget += velocity * 10
      settleTo(nearest(scrollRotation + dragTarget) * STEP)
    }
    const onPointerLeave = () => {
      pointer.inside = false
      setHovered(-1, true)
      wake()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
      if (event.target !== stage) return
      event.preventDefault()
      stepRef.current(event.key === 'ArrowRight' ? 1 : -1)
    }
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointercancel', onPointerUp)
    canvas.addEventListener('pointerleave', onPointerLeave)
    stage.addEventListener('keydown', onKeyDown)
    window.addEventListener('scroll', wake, { passive: true })

    const onScreen = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible) wake()
        else setRunning(false)
      },
      { rootMargin: '10% 0px' },
    )
    const resize = new ResizeObserver(() => {
      if (!scene) return
      scene.resize(stage.clientWidth, stage.clientHeight)
      wake()
    })

    // Three.js and the images load only once the section is about a screen away.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        import('./orbitScene')
          .then(({ createOrbitScene }) => {
            if (disposed) return
            const dotColour = getComputedStyle(stage).getPropertyValue('--orbit-dot').trim() || '#ff641c'
            try {
              scene = createOrbitScene(
                canvas,
                projects.map((project) => project.previewUrl ?? ''),
                dotColour,
              )
            } catch {
              setFailed(true)
              return
            }
            scene.resize(stage.clientWidth, stage.clientHeight)
            readScroll()
            rotation = scrollRotation
            resize.observe(stage)
            onScreen.observe(stage)
          })
          .catch(() => {
            if (!disposed) setFailed(true)
          })
      },
      { rootMargin: '120% 0px' },
    )
    near.observe(section)

    return () => {
      disposed = true
      setRunning(false)
      near.disconnect()
      onScreen.disconnect()
      resize.disconnect()
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerUp)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      stage.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('scroll', wake)
      delete canvas.dataset.cursor
      stepRef.current = () => {}
      scene?.dispose()
    }
  }, [ring, projects, count, turn, navigate])

  // Reveal, once, as the section comes up (as in the reference): the heading's lines rise out of
  // their masks one after the other, and the top row fades in. Measured on the section, since the
  // stage holding the heading is sticky.
  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!ring || !hasProjects || !section) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const lines = section.querySelectorAll('[data-heading="line"]')
      const top = section.querySelector('[data-orbit="top"]')
      gsap.set(lines, { yPercent: 105 })
      gsap.set(top, { autoAlpha: 0, y: 24 })
      ScrollTrigger.create({
        trigger: section,
        start: 'top 50%',
        once: true,
        onEnter: () => {
          gsap.to(lines, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.09 })
          gsap.to(top, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.15 })
        },
      })
    })
    return () => mm.revert()
  }, [ring, hasProjects])

  if (count === 0) return null
  // Without the ring the lines reveal with the page's other headings (useScrollReveal).
  const heading = (
    <h2 id="services-work-title" className={styles.heading}>
      {HEADING_LINES.map((line, index) => (
        <span key={line} className={styles.mask}>
          <span
            className={index === ACCENT_LINE ? `${styles.line} text-accent` : styles.line}
            {...(ring ? { 'data-heading': 'line' } : { 'data-reveal': 'line' })}
          >
            {line}
          </span>
          {index < HEADING_LINES.length - 1 ? ' ' : null}
        </span>
      ))}
    </h2>
  )

  if (!ring) {
    return (
      <section className={styles.plain} aria-labelledby="services-work-title">
        <div className={`container ${styles.plainHead}`}>
          <div data-reveal="fade">
            <SectionLabel>Selected work</SectionLabel>
          </div>
          {heading}
        </div>
        <ul className={`container ${styles.grid}`}>
          {projects.map((project) => (
            <li key={project.id}>
              <Link
                to={ROUTES.project(project.slug)}
                className={styles.card}
                data-cursor="explore"
                viewTransition
              >
                <span className={styles.media}>
                  <img src={project.previewUrl ?? ''} alt="" loading="lazy" decoding="async" draggable={false} />
                </span>
                <span className={styles.cardTitle}>{project.title}</span>
                <span className={styles.tags}>{tagLine(project)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    )
  }

  const current = projects[Math.min(active, count - 1)]
  return (
    <section
      ref={sectionRef}
      className={styles.section}
      style={{ '--orbit-travel': `${(turn * SVH_PER_RADIAN).toFixed(1)}svh` } as CSSProperties}
      data-empty={empty || undefined}
      aria-labelledby="services-work-title"
    >
      <div
        ref={stageRef}
        className={styles.stage}
        tabIndex={0}
        aria-roledescription="carousel"
        aria-label="Selected projects. Use the left and right arrow keys to move between them."
      >
        <div className={`container ${styles.top}`} data-orbit="top">
          <SectionLabel>Selected work</SectionLabel>
          <p className={styles.counter} aria-hidden="true">
            <b key={active}>{pad(active + 1)}</b> / {pad(count)}
          </p>
        </div>

        {heading}

        <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />

        <div className={`container ${styles.caption}`}>
          <div className={styles.now} key={current.id} aria-live="polite">
            <p className={styles.title}>{current.title}</p>
            <p className={styles.tagLine}>{tagLine(current)}</p>
            {current.description && <p className={styles.description}>{current.description}</p>}
          </div>
          <div className={styles.nav}>
            <button
              type="button"
              className={styles.arrow}
              onClick={() => stepRef.current(-1)}
              disabled={active === 0}
              aria-label="Previous project"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M13 8H3M7 4 3 8l4 4" />
              </svg>
            </button>
            <button
              type="button"
              className={styles.arrow}
              onClick={() => stepRef.current(1)}
              disabled={active === count - 1}
              aria-label="Next project"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </button>
            <Button to={ROUTES.project(current.slug)} className={styles.open}>
              View project
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
