import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useLayoutEffect, useRef } from 'react'
import dividerGlowUrl from '../../../assets/images/footer/divider-glow.svg'
import shapeUrl from '../../../assets/images/footer/glossy-shape.webp'
import { GoldButton } from '../../../components/GoldButton/GoldButton'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { SiteFooter } from '../../../components/SiteFooter/SiteFooter'
import { ROUTES } from '../../../config/navigation'
import styles from './HomeContact.module.css'

gsap.registerPlugin(ScrollTrigger)

/** Side-by-side layout (copy and shape) with enough height to play the sequence in one pass. */
const WIDE_QUERY = '(min-width: 1024px) and (min-height: 600px)'
const STACKED_QUERY = '(max-width: 1023.98px), (max-height: 599.98px)'

/**
 * Home closing section (Figma "Home S5", node 251:2175): "HAVE AN IDEA?",
 * the LET'S CREATE SOMETHING TOGETHER. heading, a short line and LET'S TALK
 * on the left; the glossy purple-and-gold shape on the right; then the site
 * footer below a glowing gold rule.
 *
 * Wide screens: one scrubbed timeline, from the section rising into view to
 * the end of the page. The shape glides in from the right, then the copy
 * appears in order (label → heading lines → text → button), then the rule
 * draws out and the footer follows (logo → divider → links → contact links →
 * rule → copyright). It reverses when scrolling back.
 *
 * Stacked (tablet / mobile): the same order, each part revealing as it
 * scrolls in. The shape floats gently and a soft reflection sweeps across it
 * while it is on screen. Reduced motion: everything in place, no motion.
 */
export function HomeContact() {
  const sectionRef = useRef<HTMLElement>(null)
  const shapeRef = useRef<HTMLDivElement>(null)

  // The reflection sweep runs only while the shape is on screen.
  useEffect(() => {
    const shape = shapeRef.current
    if (!shape) return
    const observer = new IntersectionObserver(([entry]) => {
      shape.toggleAttribute('data-active', entry.isIntersecting)
    })
    observer.observe(shape)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const q = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, section)
    const [shape] = q('[data-cta="shape"]')
    const [float] = q('[data-cta="float"]')
    if (!shape || !float) return

    const mm = gsap.matchMedia()
    mm.add(
      { wide: WIDE_QUERY, stacked: STACKED_QUERY, reduce: '(prefers-reduced-motion: reduce)' },
      (context) => {
        const { wide, reduce } = context.conditions ?? {}
        if (reduce) return

        // A slow, gentle float (independent of the scroll), paused while the section is off screen.
        const floating = gsap
          .timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut' } })
          .to(float, { yPercent: -2.2, rotation: -1.2, duration: 3.6 })
          .to(float, { yPercent: 1.4, rotation: 0.8, duration: 3.2 })
        ScrollTrigger.create({
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => (self.isActive ? floating.play() : floating.pause()),
        })

        const shapeFrom = { autoAlpha: 0, xPercent: 38, rotation: 5, scale: 0.92 }
        const shapeTo = { autoAlpha: 1, xPercent: 0, rotation: 0, scale: 1 }
        const rise = { autoAlpha: 0, y: 30 }
        const shown = { autoAlpha: 1, y: 0 }
        /**
         * Adds one tween per element, `step` apart. (A single staggered fromTo only
         * applies its starting state to the first element before it plays.)
         */
        const staggerIn = (
          timeline: gsap.core.Timeline,
          targets: HTMLElement[],
          from: gsap.TweenVars,
          to: gsap.TweenVars,
          at: number,
          step: number,
        ) => {
          targets.forEach((target, index) => {
            timeline.fromTo(target, from, { ...to }, at + index * step)
          })
        }

        if (wide) {
          const timeline = gsap.timeline({
            defaults: { ease: 'power3.out' },
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              // clamp() keeps the end within the page, so the last step always completes.
              end: 'clamp(bottom bottom)',
              // Lenis already smooths the scroll, so the timeline follows it directly.
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          // 1. The shape glides in from the right.
          timeline.fromTo(shape, shapeFrom, { ...shapeTo, duration: 3.2 }, 0)
          // 2. The copy, in order.
          timeline.fromTo(
            q('[data-cta="label"]'),
            { ...rise, x: -16 },
            { ...shown, x: 0, duration: 0.8 },
            1.1,
          )
          q('[data-cta="line"]').forEach((line, index) => {
            timeline.fromTo(
              line,
              { autoAlpha: 0, yPercent: 60 },
              { autoAlpha: 1, yPercent: 0, duration: 0.9 },
              1.5 + index * 0.35,
            )
          })
          timeline
            .fromTo(q('[data-cta="text"]'), rise, { ...shown, duration: 0.8 }, 2.7)
            .fromTo(q('[data-cta="button"]'), rise, { ...shown, duration: 0.8 }, 3.1)
            // 3. The glowing rule draws out, then the footer.
            .fromTo(
              q('[data-cta="glow"]'),
              { autoAlpha: 0, scaleX: 0 },
              { autoAlpha: 1, scaleX: 1, duration: 0.9, ease: 'power2.inOut' },
              3.7,
            )
            .fromTo(q('[data-footer="logo"]'), rise, { ...shown, duration: 0.7 }, 4.2)
            .fromTo(
              q('[data-footer="divider"]'),
              { autoAlpha: 0, scaleY: 0 },
              { autoAlpha: 1, scaleY: 1, duration: 0.6 },
              4.4,
            )
          staggerIn(timeline, q('[data-footer="link"]'), rise, { ...shown, duration: 0.6 }, 4.5, 0.12)
          staggerIn(timeline, q('[data-footer="social"]'), rise, { ...shown, duration: 0.6 }, 4.8, 0.12)
          timeline
            .fromTo(
              q('[data-footer="rule"]'),
              { autoAlpha: 0, scaleX: 0 },
              { autoAlpha: 1, scaleX: 1, duration: 0.7 },
              5.3,
            )
            .fromTo(q('[data-footer="copyright"]'), rise, { ...shown, duration: 0.6 }, 5.6)
          return
        }

        // Stacked: each part reveals as it scrolls in (top to bottom keeps the order).
        const reveal = (
          targets: HTMLElement[],
          from: gsap.TweenVars,
          to: gsap.TweenVars,
          trigger?: HTMLElement,
        ) => {
          if (targets.length === 0) return
          gsap.fromTo(targets, from, {
            ...to,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: trigger ?? targets[0],
              start: 'clamp(top 92%)',
              end: 'clamp(top 62%)',
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
        }
        reveal([shape], shapeFrom, shapeTo)
        reveal(q('[data-cta="label"]'), { ...rise, x: -16 }, { ...shown, x: 0 })
        q('[data-cta="line"]').forEach((line) =>
          reveal([line], { autoAlpha: 0, yPercent: 60 }, { autoAlpha: 1, yPercent: 0 }),
        )
        reveal(q('[data-cta="text"]'), rise, shown)
        reveal(q('[data-cta="button"]'), rise, shown)
        reveal(q('[data-cta="glow"]'), { autoAlpha: 0, scaleX: 0 }, { autoAlpha: 1, scaleX: 1 })
        const [footer] = q('footer')
        if (!footer) return
        // The footer sits at the very end of the page: one staggered reveal as it scrolls in.
        const footerTimeline = gsap.timeline({
          defaults: { ease: 'power3.out' },
          scrollTrigger: {
            trigger: footer,
            start: 'top 95%',
            end: 'clamp(bottom bottom)',
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
        staggerIn(footerTimeline, q('[data-footer="logo"], [data-footer="divider"]'), rise, shown, 0, 0.1)
        staggerIn(footerTimeline, q('[data-footer="link"]'), rise, shown, 0.2, 0.1)
        staggerIn(footerTimeline, q('[data-footer="social"]'), rise, shown, 0.4, 0.1)
        footerTimeline
          .fromTo(q('[data-footer="rule"]'), { autoAlpha: 0, scaleX: 0 }, { autoAlpha: 1, scaleX: 1 }, 0.8)
          .fromTo(q('[data-footer="copyright"]'), rise, shown, 0.9)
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
    <section ref={sectionRef} className={styles.contact} aria-labelledby="contact-title">
      <div className={styles.upper}>
        <div className={styles.copy}>
          <div className={styles.label} data-cta="label">
            <SectionLabel>HAVE AN IDEA?</SectionLabel>
          </div>
          <h2 id="contact-title" className={styles.heading}>
            <span className={styles.line} data-cta="line">
              LET’S CREATE
            </span>{' '}
            <span className={styles.line} data-cta="line">
              SOMETHING
            </span>{' '}
            <span className={styles.line} data-cta="line">
              <span className="text-gradient-gold">TOGETHER.</span>
            </span>
          </h2>
          <p className={styles.text} data-cta="text">
            Have a project in mind? Let’s turn it into something memorable.
          </p>
          <div className={styles.button} data-cta="button">
            <GoldButton to={ROUTES.contact}>LET’S TALK</GoldButton>
          </div>
        </div>

        <div ref={shapeRef} className={styles.shape} data-cta="shape" aria-hidden="true">
          <div className={styles.float} data-cta="float">
            <img src={shapeUrl} alt="" width={1454} height={1082} loading="lazy" decoding="async" />
            {/* A soft highlight sweeping across the surface, masked to the shape. */}
            <span className={styles.reflection} />
          </div>
        </div>
      </div>

      <img className={styles.glow} src={dividerGlowUrl} alt="" width={1744} height={39} data-cta="glow" />

      <SiteFooter />
    </section>
  )
}
