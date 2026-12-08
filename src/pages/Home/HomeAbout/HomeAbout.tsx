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

const HEADING: { text: string; accent?: boolean }[][] = [
  [{ text: 'I' }, { text: 'DESIGNED' }, { text: 'THINGS' }],
  [{ text: 'PEOPLE' }, { text: 'ACTUALLY', accent: true }],
  [{ text: 'USE.', accent: true }],
]

const DISCS: DiscVariant[] = [
  'orange', 'ink', 'orange', 'paper', 'ink', 'orange', 'orange', 'ink', 'paper',
  'orange', 'ink', 'orange', 'ink', 'paper', 'orange', 'ink', 'orange', 'orange',
]

export function HomeAbout() {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    if (!section || !stage) return
    const q = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-about="${name}"]`, section)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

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
      requestDrop()
      return () => {
        disposed = true
        physics?.destroy()
      }
    }

    const timeline = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
    timeline
      .fromTo(
        q('label'),
        { autoAlpha: 0, x: -24, clipPath: 'inset(0% 100% 0% 0%)' },
        { autoAlpha: 1, x: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8 },
        0,
      )
      .fromTo(q('intro'), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 0.15)
      .fromTo(
        q('line'),
        { yPercent: 105 },
        { yPercent: 0, duration: 1.05, stagger: 0.13, ease: 'power4.out' },
        0.35,
      )
      .fromTo(q('floor'), { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: 'power2.inOut' }, 0.6)
      .call(requestDrop, [], 1.05)
      .fromTo(
        q('outro'),
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.12 },
        1.9,
      )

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
