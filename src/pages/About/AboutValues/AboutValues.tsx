import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useLayoutEffect, useRef } from 'react'
import characterUrl from '../../../assets/images/about/values-vr.webp'
import { HoloCard } from '../../../components/HoloCard/HoloCard'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import styles from './AboutValues.module.css'
import { GoldCurve } from './GoldCurve'
import { VALUES } from './values'

gsap.registerPlugin(ScrollTrigger)

const WIDE_QUERY = '(min-width: 1200px)'
const STACKED_QUERY = '(max-width: 1199.98px)'

/**
 * About "My Values" (Figma frame 251:48, y 4012–4890): MY VALUES label,
 * "WHAT DRIVES ME FORWARD." (gold FORWARD.) and four value cards on the
 * left, the VR character on the right, and two glowing gold light curves
 * (top right, bottom left).
 *
 * The scroll sequence (scrubbed, reversible): both curves draw at the same
 * time → the character rises and fades in → the gold line on its visor lights
 * up (then a soft glint keeps travelling along it) → label → title → the
 * four cards, one after another. The cards share the Education & Experience
 * interaction (HoloCard: tilt, gold light, lift).
 *
 * Below 1200px (proposed): the character above the text, the cards in two
 * columns (one on phones); each part reveals as it scrolls in, in the same
 * order. Reduced motion: everything in place, the visor line steadily lit.
 */
export function AboutValues() {
  const sectionRef = useRef<HTMLElement>(null)
  const visorRef = useRef<SVGSVGElement>(null)

  // The visor glint only runs while it is on screen.
  useEffect(() => {
    const visor = visorRef.current
    if (!visor) return
    const observer = new IntersectionObserver(([entry]) =>
      visor.toggleAttribute('data-active', entry.isIntersecting),
    )
    observer.observe(visor)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const q = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-values="${name}"]`, section)
    const draws = gsap.utils.toArray<SVGPathElement>('[data-curve-draw]', section)
    const rise = { autoAlpha: 0, y: 30 }
    const shown = { autoAlpha: 1, y: 0, ease: 'power3.out' }

    const mm = gsap.matchMedia()
    mm.add(
      { wide: WIDE_QUERY, stacked: STACKED_QUERY, reduce: '(prefers-reduced-motion: reduce)' },
      (context) => {
        const { wide, reduce } = context.conditions ?? {}
        if (reduce) return

        if (wide) {
          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: 'top 78%',
              // clamp() keeps the end within the page, so the sequence always completes.
              end: 'clamp(bottom 96%)',
              // Lenis already smooths the scroll, so the timeline follows it directly.
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          // 1. Both curves draw together.
          timeline.fromTo(
            draws,
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 0.24, ease: 'power1.inOut' },
            0,
          )
          // 2. The character rises in, then its visor line lights up.
          timeline
            .fromTo(
              q('character'),
              { autoAlpha: 0, y: 50 },
              { autoAlpha: 1, y: 0, duration: 0.2, ease: 'power2.out' },
              0.14,
            )
            .fromTo(q('visor'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08, ease: 'power1.out' }, 0.32)
            // 3. Label, title and the four cards, in order.
            .fromTo(
              q('label'),
              { autoAlpha: 0, x: -60 },
              { autoAlpha: 1, x: 0, duration: 0.1, ease: 'power3.out' },
              0.4,
            )
            .fromTo(q('title'), rise, { ...shown, duration: 0.12 }, 0.48)
          q('card').forEach((card, index) => {
            timeline.fromTo(card, rise, { ...shown, duration: 0.12 }, 0.6 + index * 0.1)
          })
          return
        }

        // Stacked: the curves draw as the section arrives, the character and its visor next…
        gsap.fromTo(
          draws,
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            ease: 'power1.inOut',
            scrollTrigger: {
              trigger: section,
              start: 'top 90%',
              end: 'top 35%',
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        )
        const [character] = q('character')
        if (character) {
          gsap
            .timeline({
              scrollTrigger: {
                trigger: character,
                start: 'clamp(top 88%)',
                end: 'clamp(center 55%)',
                scrub: true,
                invalidateOnRefresh: true,
              },
            })
            .fromTo(
              character,
              { autoAlpha: 0, y: 40 },
              { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out' },
              0,
            )
            .fromTo(q('visor'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0.7)
        }
        // …then label, title and cards, each as it scrolls in (top to bottom keeps the order).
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
        for (const title of q('title')) reveal(title, rise, shown)
        for (const card of q('card')) reveal(card, rise, shown)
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
    <section ref={sectionRef} className={styles.values} aria-labelledby="about-values-title">
      <div className={styles.stage}>
        <GoldCurve className={styles.curveTop} />
        <GoldCurve className={styles.curveBottom} />

        <div className={styles.content}>
          <div className={styles.label} data-values="label">
            <SectionLabel>MY VALUES</SectionLabel>
          </div>
          <h2 id="about-values-title" className={styles.title} data-values="title">
            WHAT DRIVES ME <span className="text-gradient-gold">FORWARD.</span>
          </h2>

          <ul className={styles.cards}>
            {VALUES.map((value) => (
              <li key={value.key} className={styles.cardItem} data-values="card">
                <HoloCard className={styles.holo}>
                  <article className={styles.card}>
                    <span className={styles.tile} aria-hidden="true">
                      <span className={styles.icon}>
                        <img
                          src={value.icon}
                          alt=""
                          style={{
                            left: `${value.iconBox[0]}%`,
                            top: `${value.iconBox[1]}%`,
                            width: `${value.iconBox[2]}%`,
                            height: `${value.iconBox[3]}%`,
                          }}
                        />
                      </span>
                    </span>
                    <div className={styles.cardText}>
                      <h3 className={styles.cardTitle}>{value.title}</h3>
                      <p className={styles.cardBody}>{value.text}</p>
                    </div>
                  </article>
                </HoloCard>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.character} data-values="character">
          <img src={characterUrl} alt="" width={1104} height={1424} loading="lazy" decoding="async" />
          {/* The gold line on the visor, traced over the image: a steady glow plus a glint travelling along it. */}
          <svg
            ref={visorRef}
            className={styles.visor}
            viewBox="0 0 1104 1424"
            preserveAspectRatio="none"
            aria-hidden="true"
            data-values="visor"
          >
            <path className={styles.visorGlow} d="M98 300 L236 432 L430 422" pathLength={1} />
            <path className={styles.visorGlint} d="M98 300 L236 432 L430 422" pathLength={1} />
          </svg>
        </div>
      </div>
    </section>
  )
}
