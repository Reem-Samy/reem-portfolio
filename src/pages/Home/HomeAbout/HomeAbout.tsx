import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { GlossyOrbHandle } from '../../../components/GlossyOrb/GlossyOrb'
import { GoldOutlineButton } from '../../../components/GoldOutlineButton/GoldOutlineButton'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { ROUTES } from '../../../config/navigation'
import styles from './HomeAbout.module.css'

gsap.registerPlugin(ScrollTrigger)

// Three.js loads in its own chunk (shared with the intro's lanyard), not in the main bundle.
const GlossyOrb = lazy(() =>
  import('../../../components/GlossyOrb/GlossyOrb').then((module) => ({ default: module.GlossyOrb })),
)

/** The pinned (desktop) sequence needs the three-column layout and enough height to show it whole. */
const PINNED_QUERY = '(min-width: 1200px) and (min-height: 640px)'
const FLOW_QUERY = '(max-width: 1199.98px), (max-height: 639.98px)'
/** Desktop: the timeline starts when the section's top reaches this share of the screen height… */
const APPROACH = 0.7
/** …and the section then stays pinned for this many screen heights. */
const PIN_LENGTH = 1.6

/**
 * Home "About Me" (Figma "Home S3", node 251:2055): ABOUT ME label, heading,
 * introduction and MORE ABOUT ME on the left; the glass orb in the centre;
 * a second paragraph and the gold "Passionate" card on the right.
 *
 * Desktop: one scrubbed GSAP timeline drives the whole sequence. It starts as
 * the section rises into view (the orb descends from above first, already
 * turning), then the section pins while the content appears in order:
 * label → heading lines → introduction → right paragraph → card (sliding in
 * from the right) → button. The orb turns one full revolution over the whole
 * sequence, so its purple and gold reflections follow the scroll in either
 * direction and stop when the scroll stops. Everything reverses when
 * scrolling back.
 *
 * Tablet / mobile (and short desktop screens): no pinning; the stacked content
 * reveals in the same order as it scrolls in, and the orb still descends and
 * turns with the scroll. Reduced motion: the final layout, without motion.
 */
export function HomeAbout() {
  const sectionRef = useRef<HTMLElement>(null)
  const orbRef = useRef<GlossyOrbHandle | null>(null)
  /** The scroll-driven spin (kept here so the orb picks it up whenever it mounts). */
  const spinRef = useRef(0)
  const cardRef = useRef<HTMLDivElement>(null)
  const [orbUnavailable, setOrbUnavailable] = useState(false)

  // The orb loads lazily: hand it the current spin as soon as it mounts.
  const attachOrb = useCallback((handle: GlossyOrbHandle | null) => {
    orbRef.current = handle
    handle?.setSpin(spinRef.current)
  }, [])

  // The card's travelling gold reflection only animates while the card is on screen.
  useEffect(() => {
    const card = cardRef.current
    if (!card) return
    const observer = new IntersectionObserver(([entry]) => {
      card.toggleAttribute('data-active', entry.isIntersecting)
    })
    observer.observe(card)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const q = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-about="${name}"]`, section)
    const [orb] = q('orb')
    const [card] = q('card')
    if (!orb || !card) return

    const spin = {
      get angle() {
        return spinRef.current
      },
      set angle(value: number) {
        spinRef.current = value
      },
    }
    const applySpin = () => orbRef.current?.setSpin(spinRef.current)
    /**
     * An element's layout position inside the section. Measured from offsets, not
     * getBoundingClientRect, so the element's own animated transform never skews it.
     */
    const offsetInSection = (element: HTMLElement) => {
      let left = 0
      let top = 0
      for (
        let el: HTMLElement | null = element;
        el && el !== section;
        el = el.offsetParent as HTMLElement | null
      ) {
        left += el.offsetLeft
        top += el.offsetTop
      }
      return { left, top }
    }
    /** Distance that puts the orb just above the section (its starting point). */
    const orbAbove = () => -(offsetInSection(orb).top + orb.offsetHeight * 0.85)
    /** Distance that puts the card just past the right edge of the screen. */
    const cardOffscreen = () => section.clientWidth - offsetInSection(card).left

    const mm = gsap.matchMedia()
    mm.add(
      { pinned: PINNED_QUERY, flow: FLOW_QUERY, reduce: '(prefers-reduced-motion: reduce)' },
      (context) => {
        const { pinned, reduce } = context.conditions ?? {}

        if (reduce) {
          spin.angle = 0
          applySpin()
          return
        }

        if (pinned) {
          // The pin itself: the section holds still while the sequence plays.
          ScrollTrigger.create({
            trigger: section,
            start: 'top top',
            end: () => `+=${window.innerHeight * PIN_LENGTH}`,
            pin: true,
            invalidateOnRefresh: true,
          })

          // One timeline: 10 time units across the approach plus the pinned distance.
          const timeline = gsap.timeline({
            defaults: { ease: 'power2.out' },
            scrollTrigger: {
              trigger: section,
              start: `top ${APPROACH * 100}%`,
              end: () => `+=${window.innerHeight * (APPROACH + PIN_LENGTH)}`,
              // Lenis already smooths the scroll, so the timeline follows it directly.
              scrub: true,
              invalidateOnRefresh: true,
              // A refresh restores the timeline silently (no onUpdate), so sync the orb here too.
              onRefresh: applySpin,
            },
          })
          timeline
            // Stage 1: the orb descends from above into place while turning.
            .fromTo(orb, { y: orbAbove, autoAlpha: 0 }, { y: 0, duration: 4.2, ease: 'power2.out' }, 0)
            .to(orb, { autoAlpha: 1, duration: 1.6, ease: 'power1.out' }, 0)
            // One full turn over the whole sequence.
            .to(spin, { angle: Math.PI * 2, duration: 10, ease: 'none', onUpdate: applySpin }, 0)
            // Stage 2: the label, revealed from the left.
            .fromTo(
              q('label'),
              { autoAlpha: 0, x: -24, clipPath: 'inset(0% 100% 0% 0%)' },
              { autoAlpha: 1, x: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9 },
              3.6,
            )
          // Stage 3: the heading, line by line (one tween each, so every line starts hidden).
          q('line').forEach((line, index) => {
            timeline.fromTo(
              line,
              { autoAlpha: 0, yPercent: 70 },
              { autoAlpha: 1, yPercent: 0, duration: 0.9 },
              4.2 + index * 0.45,
            )
          })
          timeline
            // Stage 4: the introduction.
            .fromTo(q('intro'), { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 5.4)
            // Stage 5: the right-hand paragraph, from the right.
            .fromTo(q('detail'), { autoAlpha: 0, x: 56 }, { autoAlpha: 1, x: 0, duration: 0.9 }, 6.1)
            // Stage 6: the card slides in from the right edge of the screen.
            .fromTo(
              card,
              { autoAlpha: 0, x: cardOffscreen },
              { autoAlpha: 1, x: 0, duration: 1.4, ease: 'power3.out' },
              6.7,
            )
            // Stage 7: the button.
            .fromTo(q('cta'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 8.1)

          return
        }

        // Flow layout: the orb descends and turns with the section's scroll…
        gsap
          .timeline({
            scrollTrigger: {
              trigger: section,
              start: 'top 90%',
              end: 'top 20%',
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          .fromTo(orb, { y: orbAbove, autoAlpha: 0 }, { y: 0, ease: 'power2.out' }, 0)
          .to(orb, { autoAlpha: 1, duration: 0.4, ease: 'power1.out' }, 0)
        gsap.to(spin, {
          angle: Math.PI * 2,
          ease: 'none',
          onUpdate: applySpin,
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true,
            onRefresh: applySpin,
          },
        })

        // …and each element reveals as it scrolls in (top to bottom, so the order is kept).
        const reveal = (target: HTMLElement, from: gsap.TweenVars) =>
          gsap.fromTo(target, from, {
            autoAlpha: 1,
            x: 0,
            y: 0,
            yPercent: 0,
            // Only elements that start clipped (the label's wipe) animate a clip-path; it ends
            // past their edges, so glows and borders are never cut. Others are never clipped.
            ...(from.clipPath ? { clipPath: 'inset(-50% -10% -50% -10%)' } : {}),
            ease: 'power2.out',
            scrollTrigger: {
              trigger: target,
              // clamp() keeps both points within the page, so the last element always completes.
              start: 'clamp(top 92%)',
              end: 'clamp(top 66%)',
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
        const hidden: [string, gsap.TweenVars][] = [
          ['label', { autoAlpha: 0, x: -24, clipPath: 'inset(0% 100% 0% 0%)' }],
          ['line', { autoAlpha: 0, yPercent: 70 }],
          ['intro', { autoAlpha: 0, y: 32 }],
          ['detail', { autoAlpha: 0, x: 40 }],
          ['card', { autoAlpha: 0, x: () => Math.min(cardOffscreen(), window.innerWidth * 0.5) }],
          ['cta', { autoAlpha: 0, y: 24 }],
        ]
        for (const [name, from] of hidden) {
          for (const element of q(name)) reveal(element, from)
        }
      },
    )

    // Orientation changes resize the viewport: re-measure every trigger afterwards.
    const onOrientation = () => ScrollTrigger.refresh()
    window.addEventListener('orientationchange', onOrientation)

    return () => {
      window.removeEventListener('orientationchange', onOrientation)
      mm.revert()
    }
  }, [])

  return (
    <section ref={sectionRef} className={styles.about} aria-labelledby="about-title">
      <div className={styles.layout}>
        <div className={styles.lead}>
          <div data-about="label" className={styles.labelWrap}>
            <SectionLabel>ABOUT ME</SectionLabel>
          </div>
          <h2 id="about-title" className={styles.heading}>
            <span className={styles.line} data-about="line">
              I DESIGNED THINGS
            </span>{' '}
            <span className={styles.line} data-about="line">
              PEOPLE <span className={`${styles.goldTop} text-gradient-gold`}>ACTUALLY</span>
            </span>{' '}
            <span className={styles.line} data-about="line">
              <span className={`${styles.goldBottom} text-gradient-gold`}>USE.</span>
            </span>
          </h2>
          <p className={styles.intro} data-about="intro">
            I’m Reem Mohamed Samy, a Digital Arts &amp; Design student with a strong interest in UI/UX design,
            web design, and frontend development. I enjoy turning ideas into clear and engaging digital
            experiences that are both visually appealing and easy to use. My work combines creativity with
            functionality, from designing interfaces and prototypes to creating complete visual concepts and
            responsive web experiences.
          </p>
          <div className={styles.cta} data-about="cta">
            <GoldOutlineButton to={ROUTES.about}>MORE ABOUT ME</GoldOutlineButton>
          </div>
        </div>

        <div className={styles.orb} data-about="orb">
          {orbUnavailable ? (
            <div className={styles.orbFallback} aria-hidden="true" />
          ) : (
            <Suspense fallback={null}>
              <GlossyOrb
                ref={attachOrb}
                decorative
                interactive={false}
                autoRotate={false}
                onUnavailable={() => setOrbUnavailable(true)}
              />
            </Suspense>
          )}
        </div>

        <div className={styles.aside}>
          <p className={styles.detail} data-about="detail">
            I’m always exploring new styles, tools, and technologies to improve the way I design and solve
            problems. I enjoy experimenting with different visual directions while keeping the user experience
            simple and meaningful. Through my projects, I aim to create work that has a strong identity,
            communicates ideas clearly, and reflects my growth as both a designer and developer.
          </p>
          <div ref={cardRef} className={styles.card} data-about="card">
            <p className={styles.statement}>
              <span className="text-gradient-gold">Passionate</span> about turning ideas into meaning digital
              experience.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
