import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { HoloCard } from '../../../components/HoloCard/HoloCard'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import styles from './AboutJourney.module.css'
import { JOURNEY } from './journey'

gsap.registerPlugin(ScrollTrigger)

/** The horizontal timeline (desktop and tablet); below this the timeline runs vertically. */
const ROW_QUERY = '(min-width: 1024px)'
const COLUMN_QUERY = '(max-width: 1023.98px)'

/**
 * About "Education & Experience" (Figma "Group 113", node 251:102): the
 * EDUCATION & EXPERIENCE label, "MY JOURNEY / SO FAR." and a paragraph on the
 * left; a gold timeline with three dots above three journey cards on the
 * right. The cards tilt and catch the light like holo foil (HoloCard,
 * adapted from React Bits Holo Card).
 *
 * As the section scrolls in (scrubbed, reversible): label (from the left) →
 * heading lines → paragraph → the gold line draws from left to right, each
 * dot lighting up (and then pulsing softly) as the line reaches it → the
 * cards rise in from left to right.
 *
 * Below 1024px the timeline runs vertically beside the stacked cards: the
 * line grows with the scroll and each dot and card appear as the line
 * reaches them. Reduced motion: everything in place.
 */
export function AboutJourney() {
  const sectionRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const q = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-journey="${name}"]`, section)
    const rise = { autoAlpha: 0, y: 30 }
    const shown = { autoAlpha: 1, y: 0, ease: 'power3.out' }
    const dotHidden = { autoAlpha: 0, scale: 0.3 }
    const dotShown = { autoAlpha: 1, scale: 1, ease: 'back.out(2)' }

    const mm = gsap.matchMedia()
    mm.add(
      { row: ROW_QUERY, column: COLUMN_QUERY, reduce: '(prefers-reduced-motion: reduce)' },
      (context) => {
        const { row, reduce } = context.conditions ?? {}
        if (reduce) return

        if (row) {
          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: 'top 78%',
              // clamp() keeps the end within the page, so the sequence always completes.
              end: 'clamp(bottom 92%)',
              // Lenis already smooths the scroll, so the timeline follows it directly.
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          // 1. Label, heading lines, paragraph.
          timeline.fromTo(
            q('label'),
            { autoAlpha: 0, x: -60 },
            { autoAlpha: 1, x: 0, duration: 0.12, ease: 'power3.out' },
            0,
          )
          q('line').forEach((line, index) => {
            timeline.fromTo(
              line,
              { autoAlpha: 0, yPercent: 60 },
              { ...shown, yPercent: 0, y: 0, duration: 0.14 },
              0.08 + index * 0.08,
            )
          })
          timeline.fromTo(q('text'), rise, { ...shown, duration: 0.14 }, 0.26)
          // 2. The gold line draws left to right; each dot lights up as the line reaches it.
          const drawAt = 0.42
          const drawFor = 0.3
          timeline.fromTo(q('rail'), { scaleX: 0 }, { scaleX: 1, duration: drawFor, ease: 'none' }, drawAt)
          q('dot').forEach((dot, index) => {
            timeline.fromTo(
              dot,
              dotHidden,
              { ...dotShown, duration: 0.05 },
              drawAt + (drawFor * JOURNEY[index].dotAt) / 100,
            )
          })
          // 3. The cards, left to right.
          q('card').forEach((card, index) => {
            timeline.fromTo(card, rise, { ...shown, duration: 0.14 }, drawAt + drawFor + 0.02 + index * 0.08)
          })
          return
        }

        // Vertical timeline: header parts reveal as they scroll in…
        const reveal = (target: HTMLElement, from: gsap.TweenVars, to: gsap.TweenVars) =>
          gsap.fromTo(target, from, {
            ...to,
            scrollTrigger: {
              trigger: target,
              start: 'clamp(top 92%)',
              end: 'clamp(top 70%)',
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
        for (const label of q('label'))
          reveal(label, { autoAlpha: 0, x: -40 }, { autoAlpha: 1, x: 0, ease: 'power3.out' })
        for (const line of q('line'))
          reveal(line, { autoAlpha: 0, yPercent: 60 }, { autoAlpha: 1, yPercent: 0, ease: 'power3.out' })
        for (const text of q('text')) reveal(text, rise, shown)

        // …the line grows with its tip at 75% of the screen, and each dot and card appear as it gets there.
        const [list] = q('list')
        const [railColumn] = q('rail-column')
        if (list && railColumn) {
          gsap.fromTo(
            railColumn,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: list,
                start: 'clamp(top 75%)',
                end: 'clamp(bottom 75%)',
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          )
        }
        q('item').forEach((item) => {
          const dot = item.querySelector<HTMLElement>('[data-journey="item-dot"]')
          const card = item.querySelector<HTMLElement>('[data-journey="card"]')
          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: item,
              start: 'clamp(top 75%)',
              end: 'clamp(top 50%)',
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          if (dot) timeline.fromTo(dot, dotHidden, { ...dotShown, duration: 0.25 }, 0)
          if (card) timeline.fromTo(card, rise, { ...shown, duration: 0.75 }, 0.2)
        })
      },
    )

    const onOrientation = () => ScrollTrigger.refresh()
    window.addEventListener('orientationchange', onOrientation)
    return () => {
      window.removeEventListener('orientationchange', onOrientation)
      mm.revert()
    }
  }, [])

  return (
    <section ref={sectionRef} className={styles.journey} aria-labelledby="about-journey-title">
      <div className={styles.inner}>
        <div className={styles.intro}>
          <div className={styles.label} data-journey="label">
            <SectionLabel>EDUCATION &amp; EXPERIENCE</SectionLabel>
          </div>
          <h2 id="about-journey-title" className={styles.heading}>
            <span className={styles.line} data-journey="line">
              MY JOURNEY
            </span>{' '}
            <span className={styles.line} data-journey="line">
              <span className="text-gradient-gold">SO FAR.</span>
            </span>
          </h2>
          <p className={styles.text} data-journey="text">
            I’m currently a Digital Arts &amp; Design student, continuously exploring the world of design,
            development, and emerging technologies. My journey is a mix of academic learning, personal
            projects, and hands-on experience that helps me grow every day.
          </p>
        </div>

        <div className={styles.track}>
          {/* Horizontal timeline (desktop / tablet). */}
          <div className={styles.rail} aria-hidden="true">
            <span className={styles.railLine} data-journey="rail" />
            {JOURNEY.map((step) => (
              <span
                key={step.key}
                className={`${styles.dot} ${styles.railDot}`}
                style={{ '--at': `${step.dotAt}%` } as CSSProperties}
                data-journey="dot"
              />
            ))}
          </div>

          <div className={styles.listWrap} data-journey="list">
            {/* Vertical timeline (below 1024px). */}
            <span className={styles.railColumn} data-journey="rail-column" aria-hidden="true" />
            <ol className={styles.list}>
              {JOURNEY.map((step) => (
                <li key={step.key} className={styles.item} data-journey="item">
                  <span
                    className={`${styles.dot} ${styles.itemDot}`}
                    data-journey="item-dot"
                    aria-hidden="true"
                  />
                  <div className={styles.cardWrap} data-journey="card">
                    <HoloCard className={styles.holo}>
                      <article className={styles.card}>
                        <div className={styles.cardBody}>
                          <div className={styles.cardHead}>
                            <span className={styles.icon} aria-hidden="true">
                              <img
                                src={step.icon}
                                alt=""
                                style={{
                                  left: `${step.iconBox[0]}%`,
                                  top: `${step.iconBox[1]}%`,
                                  width: `${step.iconBox[2]}%`,
                                  height: `${step.iconBox[3]}%`,
                                }}
                              />
                            </span>
                            <span className={styles.period}>{step.period}</span>
                          </div>
                          <h3 className={styles.cardTitle}>{step.title}</h3>
                          <p className={styles.cardText}>{step.text}</p>
                        </div>
                      </article>
                    </HoloCard>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
