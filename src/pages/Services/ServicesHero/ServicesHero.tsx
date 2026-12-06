import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef } from 'react'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { useRootOutletContext } from '../../../layouts/RootLayout/rootOutletContext'
import type { GlassScene, GlassState, HeadingLine } from './glassScene'
import styles from './ServicesHero.module.css'

gsap.registerPlugin(ScrollTrigger)

const HEADING_LINES = ['What I can', 'create', 'for you.']
/** The line set in the accent colour. */
const ACCENT_LINE = 2
const DESCRIPTION =
  'I combine design, development, and creativity to build engaging, user-focused digital experiences.'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Services hero (reference: laboiteaslides.fr/la-methode-labas). A full
 * screen with the SERVICES label at the top and the oversized, centred
 * WHAT I CAN / CREATE / FOR YOU. whose last line runs into a row of glass
 * blades standing across the lower third (glassScene.ts, Three.js): below
 * the blades' top edge the heading is only seen through the glass.
 *
 * - Entrance (once the page shows): the blades rise from below, the middle
 *   ones first, turning square as they land; the heading lines rise out of
 *   their masks one after another; the label follows.
 * - Scroll (scrubbed, reversible): the screen holds while the lines sink
 *   back into their masks (last line first) and the blades turn outwards
 *   and sink away; then a panel with a curved top edge rises over the
 *   hero, flattening as it comes up, carrying the line of text, whose
 *   words light up with the scroll. The Services list follows on the same
 *   background.
 * - Reduced motion: everything in place, nothing moves. Without WebGL the
 *   heading shows whole on the plain background.
 */
export function ServicesHero() {
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<GlassScene | null>(null)
  /** What the scene shows; tweened by the entrance and the scroll, drawn by the ticker. */
  const stateRef = useRef<GlassState>({ enter: 0, out: 0 })
  const { isRevealed } = useRootOutletContext()

  // The glass scene: created once, drawn on frames where something changed.
  useLayoutEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    const title = titleRef.current
    if (!stage || !canvas || !title) return
    const reduced = prefersReducedMotion()
    if (reduced) stateRef.current = { enter: 1, out: 0 }

    let disposed = false
    let scene: GlassScene | null = null
    let visible = true
    let lastKey = ''
    let lastHeadingKey = ''
    const masks = Array.from(title.querySelectorAll<HTMLElement>('[data-hero="mask"]'))

    /** The heading lines as the scene needs them, measured from the page (they move). */
    const measure = (): HeadingLine[] => {
      const origin = stage.getBoundingClientRect()
      const offset = (rect: DOMRect) => new DOMRect(rect.left - origin.left, rect.top - origin.top, rect.width, rect.height)
      return masks.map((mask) => {
        const text = mask.querySelector<HTMLElement>('[data-hero="text"]') ?? mask
        const style = getComputedStyle(text)
        return {
          text: style.textTransform === 'uppercase' ? (text.textContent ?? '').toUpperCase() : (text.textContent ?? ''),
          font: `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`,
          colour: style.color,
          letterSpacing: style.letterSpacing,
          box: offset(text.getBoundingClientRect()),
          clip: offset(mask.getBoundingClientRect()),
        }
      })
    }

    const draw = (force = false) => {
      if (!scene) return
      const state = stateRef.current
      const lines = measure()
      const band = scene.bandTop(state)
      const headingKey = `${band.toFixed(1)}|${lines.map((line) => line.box.top.toFixed(1)).join(',')}`
      const key = `${state.enter.toFixed(4)}|${state.out.toFixed(4)}|${headingKey}`
      if (!force && key === lastKey) return
      lastKey = key
      // Repaint the heading behind the glass only when it (or the glass line) moved.
      if (force || headingKey !== lastHeadingKey) {
        lastHeadingKey = headingKey
        // The HTML heading stops where the glass starts; below that the scene shows it through the blades.
        title.style.clipPath = `inset(0 0 ${Math.max(0, stage.clientHeight - band).toFixed(1)}px 0)`
        scene.setHeading(lines, band)
      }
      scene.render(state)
    }

    const tick = () => {
      if (visible) draw()
    }

    const resize = new ResizeObserver(() => {
      if (!scene) return
      scene.resize(stage.clientWidth, stage.clientHeight)
      draw(true)
    })
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })

    // Three.js loads with this page only; the fonts must be in before the heading is painted into the scene.
    Promise.all([import('./glassScene'), document.fonts.ready])
      .then(([{ createGlassScene }]) => {
        if (disposed) return
        const style = getComputedStyle(stage)
        try {
          scene = createGlassScene(canvas, {
            background: style.getPropertyValue('--hero-bg').trim() || '#12151b',
            glow: style.getPropertyValue('--hero-glow').trim() || 'rgb(255 100 28 / 14%)',
          })
        } catch {
          stage.dataset.fallback = 'true'
          return
        }
        sceneRef.current = scene
        scene.resize(stage.clientWidth, stage.clientHeight)
        stage.dataset.ready = 'true'
        draw(true)
        resize.observe(stage)
        onScreen.observe(stage)
        if (!reduced) gsap.ticker.add(tick)
      })
      .catch(() => {
        stage.dataset.fallback = 'true'
      })

    return () => {
      disposed = true
      gsap.ticker.remove(tick)
      resize.disconnect()
      onScreen.disconnect()
      scene?.dispose()
      sceneRef.current = null
      title.style.clipPath = ''
    }
  }, [])

  // Entrance, once the page is showing.
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const lines = gsap.utils.toArray<HTMLElement>('[data-hero="in"]', root)
      const label = root.querySelector('[data-hero="label"]')
      gsap.set(lines, { yPercent: 108 })
      gsap.set(label, { autoAlpha: 0, clipPath: 'inset(0% 100% 0% 0%)' })
      stateRef.current.enter = 0
      if (!isRevealed) return
      gsap
        .timeline({ delay: 0.1 })
        .to(stateRef.current, { enter: 1, duration: 2, ease: 'none' }, 0)
        .to(lines, { yPercent: 0, duration: 1.3, stagger: 0.12, ease: 'power4.out' }, 0.35)
        .to(label, { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power3.out' }, 0.7)
    })
    return () => mm.revert()
  }, [isRevealed])

  // Scroll: the hero empties while it holds, then the panel rises over it.
  useLayoutEffect(() => {
    const root = rootRef.current
    const panel = panelRef.current
    if (!root || !panel) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const lines = gsap.utils.toArray<HTMLElement>('[data-hero="out"]', root)
      const label = root.querySelector('[data-hero="label-out"]')
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: () => `+=${window.innerHeight * 0.65}`,
            scrub: true,
          },
        })
        .fromTo(stateRef.current, { out: 0 }, { out: 1, duration: 1 }, 0)
        .fromTo(lines, { yPercent: 0 }, { yPercent: 112, duration: 0.6, stagger: { each: 0.14, from: 'end' } }, 0)
        .fromTo(label, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.3 }, 0)

      // The panel's curved edge flattens as it comes up.
      gsap.fromTo(
        panel.querySelector('[data-hero="curve"]'),
        { scaleY: 1 },
        {
          scaleY: 0.2,
          ease: 'none',
          scrollTrigger: { trigger: panel, start: 'top bottom', end: 'top 15%', scrub: true },
        },
      )
      // The words light up one after another as the text comes into view.
      gsap.fromTo(
        panel.querySelectorAll('[data-hero="word"]'),
        { opacity: 0.22 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: { trigger: panel, start: 'top 75%', end: 'top 15%', scrub: true },
        },
      )
    })
    return () => mm.revert()
  }, [])

  return (
    <div ref={rootRef} className={styles.root}>
      <section className={styles.hero} aria-labelledby="services-title">
        <div ref={stageRef} className={styles.stage}>
          <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />

          <div className={styles.top} data-hero="label-out">
            <div data-hero="label">
              <SectionLabel>Services</SectionLabel>
            </div>
          </div>

          <div ref={titleRef} className={styles.titleLayer}>
            <h1 id="services-title" className={styles.heading}>
              {HEADING_LINES.map((line, index) => (
                <span key={line} className={styles.mask} data-hero="mask">
                  <span className={styles.lineOut} data-hero="out">
                    <span
                      className={index === ACCENT_LINE ? `${styles.line} text-accent` : styles.line}
                      data-hero="in"
                    >
                      <span data-hero="text">{line}</span>
                    </span>
                  </span>
                  {index < HEADING_LINES.length - 1 ? ' ' : null}
                </span>
              ))}
            </h1>
          </div>
        </div>
        {/* Scroll room while the hero holds and empties. */}
        <div className={styles.hold} aria-hidden="true" />

        <div ref={panelRef} className={styles.panel}>
          <div className={styles.curve} data-hero="curve" aria-hidden="true" />
          <p className={`container ${styles.description}`}>
            {DESCRIPTION.split(' ').map((word, index) => (
              <span key={index} data-hero="word">
                {word}{' '}
              </span>
            ))}
          </p>
        </div>
      </section>
    </div>
  )
}
