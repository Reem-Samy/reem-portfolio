import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Fragment, useLayoutEffect, useRef } from 'react'
import { Button } from '../../../components/Button/Button'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { ROUTES } from '../../../config/navigation'
import type { AboutPhysics } from './aboutPhysics'
import { AsteriskDisc, type DiscVariant } from './AsteriskDisc/AsteriskDisc'
import styles from './HomeAbout.module.css'

gsap.registerPlugin(ScrollTrigger)

/** The heading, line by line; accent words are orange. Every word is an obstacle for the discs. */
const HEADING: { text: string; accent?: boolean }[][] = [
  [{ text: 'I' }, { text: 'DESIGNED' }, { text: 'THINGS' }],
  [{ text: 'PEOPLE' }, { text: 'ACTUALLY', accent: true }],
  [{ text: 'USE.', accent: true }],
]

/**
 * The discs in drop order (the most a layout uses: 18 on desktop). Mostly
 * orange and black with a few white ones, as in the reference.
 */
const DISCS: DiscVariant[] = [
  'orange', 'ink', 'orange', 'paper', 'ink', 'orange', 'orange', 'ink', 'paper',
  'orange', 'ink', 'orange', 'ink', 'paper', 'orange', 'ink', 'orange', 'orange',
]

/**
 * Home "About Me": an editorial, type-led section (reference: moisez.com).
 *
 * The ABOUT ME label and the introduction open the section; then the
 * oversized heading I DESIGNED THINGS / PEOPLE ACTUALLY / USE. on a fine
 * column grid; then the second paragraph, the "Passionate" line and MORE
 * ABOUT ME (→ /about).
 *
 * Round asterisk discs drop in from the top of the heading area and come to
 * rest on and around the letters (real 2D physics, see aboutPhysics.ts):
 * the mouse nudges them, and any disc can be grabbed and thrown, on touch
 * screens too.
 *
 * Entrance (plays once, when the section scrolls in): label → introduction →
 * heading lines → the floor line and the discs falling → the closing
 * paragraph, line and link. The simulation then keeps running by itself
 * while the section is on screen (scrolling never restarts it) and pauses
 * off screen. Reduced motion: no entrance; the discs are shown at rest.
 */
export function HomeAbout() {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    if (!section || !stage) return
    const q = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-about="${name}"]`, section)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Physics loads in its own chunk; the drop waits for it if it's still on its way.
    let physics: AboutPhysics | null = null
    let dropRequested = false
    let disposed = false
    const requestDrop = () => {
      dropRequested = true
      physics?.drop()
    }
    void Promise.all([import('matter-js'), import('./aboutPhysics')]).then(
      ([{ default: Matter }, { createAboutPhysics }]) => {
        if (disposed) return
        physics = createAboutPhysics(Matter, {
          stage,
          discs: q('disc'),
          words: q('word'),
          reduceMotion,
        })
        if (dropRequested) physics.drop()
      },
    )

    if (reduceMotion) {
      // Everything is visible at once; the discs are shown already settled.
      requestDrop()
      return () => {
        disposed = true
        physics?.destroy()
      }
    }

    const timeline = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
    timeline
      // 1. The label wipes in from the left.
      .fromTo(
        q('label'),
        { autoAlpha: 0, x: -24, clipPath: 'inset(0% 100% 0% 0%)' },
        { autoAlpha: 1, x: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8 },
        0,
      )
      // 2. The introduction.
      .fromTo(q('intro'), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 0.15)
      // 3. The heading rises line by line out of its masks.
      .fromTo(
        q('line'),
        { yPercent: 105 },
        { yPercent: 0, duration: 1.05, stagger: 0.13, ease: 'power4.out' },
        0.35,
      )
      // The floor line draws across under the type.
      .fromTo(q('floor'), { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: 'power2.inOut' }, 0.6)
      // 4–5. The discs fall in and settle (from here the simulation runs by itself).
      .call(requestDrop, [], 1.05)
      // 6. The closing paragraph, line and MORE ABOUT ME.
      .fromTo(
        q('outro'),
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.12 },
        1.9,
      )

    // Plays once as the section arrives; scrolling back never replays or restarts it.
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top 72%',
      once: true,
      onEnter: () => timeline.play(),
    })

    return () => {
      disposed = true
      trigger.kill()
      timeline.kill()
      physics?.destroy()
    }
  }, [])

  return (
    <section ref={sectionRef} className={styles.about} aria-labelledby="about-title">
      <div className={styles.grid} aria-hidden="true" />

      <div className={`container ${styles.top}`}>
        <div className={styles.label} data-about="label">
          <SectionLabel>ABOUT ME</SectionLabel>
        </div>
        <p className={styles.intro} data-about="intro">
          I’m Reem Mohamed Samy, a Digital Arts &amp; Design student with a strong interest in UI/UX design, web
          design, and frontend development. I enjoy turning ideas into clear and engaging digital experiences that
          are both visually appealing and easy to use. My work combines creativity with functionality, from
          designing interfaces and prototypes to creating complete visual concepts and responsive web experiences.
        </p>
      </div>

      {/* The physics stage: the heading plus the open space above it where the discs fall in. */}
      <div ref={stageRef} className={styles.stage}>
        <div className="container">
          <h2 id="about-title" className={styles.heading}>
            {HEADING.map((line, lineIndex) => (
              <Fragment key={lineIndex}>
                {lineIndex > 0 && ' '}
                <span className={styles.lineMask}>
                  <span className={styles.line} data-about="line">
                    {line.map((word, wordIndex) => (
                      <Fragment key={word.text}>
                        {wordIndex > 0 && ' '}
                        <span className={word.accent ? 'text-accent' : undefined} data-about="word">
                          {word.text}
                        </span>
                      </Fragment>
                    ))}
                  </span>
                </span>
              </Fragment>
            ))}
          </h2>
        </div>
        <div className={styles.discs} aria-hidden="true">
          {DISCS.map((variant, index) => (
            <span key={index} className={styles.disc} data-about="disc">
              <AsteriskDisc variant={variant} />
            </span>
          ))}
        </div>
        <span className={styles.floor} data-about="floor" aria-hidden="true" />
      </div>

      <div className={`container ${styles.bottom}`}>
        <p className={styles.detail} data-about="outro">
          I’m always exploring new styles, tools, and technologies to improve the way I design and solve problems. I
          enjoy experimenting with different visual directions while keeping the user experience simple and
          meaningful. Through my projects, I aim to create work that has a strong identity, communicates ideas
          clearly, and reflects my growth as both a designer and developer.
        </p>
        <p className={styles.statement} data-about="outro">
          <span className="text-accent">Passionate</span> about turning ideas into meaning digital experience.
        </p>
        <div className={styles.cta} data-about="outro">
          <Button to={ROUTES.about} variant="outline">
            More about me
          </Button>
        </div>
      </div>
    </section>
  )
}
