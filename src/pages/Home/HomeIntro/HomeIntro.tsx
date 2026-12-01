import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { BrandLogo } from '../../../components/BrandLogo/BrandLogo'
import { GoldButton } from '../../../components/GoldButton/GoldButton'
import { BADGE_TEXT } from './IdBadge/badgeArtwork'
import { IdBadge, type IdBadgeHandle } from './IdBadge/IdBadge'
import styles from './HomeIntro.module.css'
import { DESKTOP_MIN_WIDTH } from './introLayout'
import { RoleGroup } from './RoleGroup/RoleGroup'
import { ROLE_GROUPS } from './roles'

gsap.registerPlugin(ScrollTrigger)

interface HomeIntroProps {
  /** True once the preloader starts revealing the page. */
  revealed: boolean
}

/** Desktop: scroll distance of the pinned sequence, in viewport heights. */
const DESKTOP_SCROLL_LENGTH = 3.2
/** Desktop timeline positions (timeline seconds map onto the scroll distance). */
const TRANSFORM_DURATION = 1.2
const GROUP_START = 1.0
const GROUP_STAGGER = 0.95
/** Tablet / mobile: scroll distance (viewport heights) over which the card shrinks while pinned. */
const COMPACT_TRANSFORM_LENGTH = 1

const parts = (group: HTMLElement, name: string) =>
  group.querySelectorAll<HTMLElement>(`[data-part="${name}"]`)

/** Hides every part of a role group, ready to be revealed. */
const hideGroup = (group: HTMLElement) => {
  gsap.set([parts(group, 'number'), parts(group, 'title'), parts(group, 'accent'), parts(group, 'skill')], {
    autoAlpha: 0,
    y: 24,
  })
  gsap.set(parts(group, 'rule'), { autoAlpha: 0, scaleY: 0 })
}

/** Adds one group's reveal to a timeline: number → title → accent → glowing rule → skills one by one. */
const revealGroup = (timeline: gsap.core.Timeline, group: HTMLElement, at: number) =>
  timeline
    .to(parts(group, 'number'), { autoAlpha: 1, y: 0, duration: 0.3 }, at)
    .to(parts(group, 'title'), { autoAlpha: 1, y: 0, duration: 0.35 }, at + 0.1)
    .to(parts(group, 'accent'), { autoAlpha: 1, y: 0, duration: 0.35 }, at + 0.2)
    .to(parts(group, 'rule'), { autoAlpha: 1, scaleY: 1, duration: 0.35, ease: 'power2.inOut' }, at + 0.32)
    .to(parts(group, 'skill'), { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.08 }, at + 0.42)

/**
 * Home intro: Reem's interactive ID badge hanging from the top edge, the logo,
 * and the "LET'S TALK" button, followed by the four professional roles.
 *
 * Desktop (≥ 1200px) — the Figma composition: the whole section is pinned;
 * scrolling lifts and shrinks the badge while the background turns, then the
 * four groups appear around it one after another.
 *
 * Tablet / mobile — the badge stage (one screen tall) is pinned while the
 * badge rises and shrinks; the groups follow below it in a two-column
 * (tablet) or single-column (mobile) grid, sliding up beneath the badge and
 * revealing in order as each one scrolls in. Nothing ever sits on the badge.
 *
 * Every stage is scrubbed by the scroll position and reverses when scrolling
 * back. Reduced motion: no pinning or scrubbing — the final layout is shown.
 */
export function HomeIntro({ revealed }: HomeIntroProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const badgeRef = useRef<IdBadgeHandle>(null)

  // Scroll-driven sequences, one per breakpoint (rebuilt when the breakpoint changes).
  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const stage = section.querySelector<HTMLElement>('[data-intro="stage"]')
    const introBackground = section.querySelector('[data-intro="bg-intro"]')
    const groups = gsap.utils.toArray<HTMLElement>('[data-role-group]', section)
    if (!stage || !introBackground) return

    const mm = gsap.matchMedia()
    mm.add(
      {
        desktop: `(min-width: ${DESKTOP_MIN_WIDTH}px)`,
        // matchMedia only runs this when a condition matches, so tablet/mobile needs its own.
        compact: `(max-width: ${DESKTOP_MIN_WIDTH - 0.02}px)`,
        reduce: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const { desktop, reduce } = context.conditions ?? {}

        if (reduce) {
          badgeRef.current?.setProgress(1)
          gsap.set(introBackground, { opacity: 0 })
          return
        }

        badgeRef.current?.setProgress(0)
        groups.forEach(hideGroup)
        const state = { progress: 0 }
        const updateBadge = () => badgeRef.current?.setProgress(state.progress)

        if (desktop) {
          const timeline = gsap.timeline({
            defaults: { ease: 'power2.out' },
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: () => `+=${window.innerHeight * DESKTOP_SCROLL_LENGTH}`,
              pin: true,
              // Lenis already smooths the scroll, so the timeline follows it directly.
              scrub: true,
              invalidateOnRefresh: true,
              // A refresh restores the timeline silently (no onUpdate), so sync the badge here too.
              onRefresh: updateBadge,
            },
          })
          // Stage 2: the badge rises and shrinks; the background turns.
          timeline
            .to(
              state,
              { progress: 1, duration: TRANSFORM_DURATION, ease: 'power1.inOut', onUpdate: updateBadge },
              0,
            )
            .to(introBackground, { opacity: 0, duration: TRANSFORM_DURATION, ease: 'none' }, 0)
          // Stage 3: the groups in order.
          groups.forEach((group, index) => {
            revealGroup(timeline, group, GROUP_START + index * GROUP_STAGGER)
          })
          // Hold the finished layout briefly before the page scrolls on.
          timeline.to({}, { duration: 0.35 })
          return
        }

        // Tablet / mobile: pin only the badge stage while the badge transforms.
        gsap
          .timeline({
            scrollTrigger: {
              trigger: stage,
              start: 'top top',
              end: () => `+=${window.innerHeight * COMPACT_TRANSFORM_LENGTH}`,
              pin: true,
              scrub: true,
              invalidateOnRefresh: true,
              onRefresh: updateBadge,
            },
          })
          .to(state, { progress: 1, ease: 'power1.inOut', onUpdate: updateBadge }, 0)
          .to(introBackground, { opacity: 0, ease: 'none' }, 0)

        // Each group reveals as it scrolls into view; in two columns the right-hand
        // group starts a little later so the order 01 → 02 → 03 → 04 is kept.
        groups.forEach((group, index) => {
          const twoColumns = window.matchMedia('(min-width: 768px)').matches
          const later = twoColumns && index % 2 === 1 ? 8 : 0
          const timeline = gsap.timeline({
            defaults: { ease: 'power2.out' },
            scrollTrigger: {
              trigger: group,
              // clamp() keeps both points within the page, so the last group always completes.
              start: () => `clamp(top ${92 - later}%)`,
              end: () => `clamp(top ${52 - later}%)`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          revealGroup(timeline, group, 0)
        })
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

  // Entrance once the preloader lifts: header settles in; the badge swings in by itself.
  useEffect(() => {
    const header = headerRef.current
    if (!header) return
    if (!revealed) {
      gsap.set(header, { autoAlpha: 0 })
      return
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const tween = gsap.fromTo(
      header,
      { autoAlpha: 0, y: reduce ? 0 : -12 },
      { autoAlpha: 1, y: 0, duration: 0.9, delay: 0.25, ease: 'power2.out' },
    )
    ScrollTrigger.refresh()
    return () => {
      tween.kill()
    }
  }, [revealed])

  return (
    <section ref={sectionRef} className={styles.intro} aria-labelledby="home-intro-title">
      {/* Final gradient behind everything; the intro gradient fades out over it while scrolling. */}
      <div className={styles.backdrop} data-intro="backdrop" aria-hidden="true" />

      <div className={styles.stage} data-intro="stage">
        {/* Faded and scaled in by the showcase hand-off (see Home). */}
        <div className={styles.stageInner} data-intro="stage-inner">
          <div className={styles.introBackground} data-intro="bg-intro" aria-hidden="true" />
          <IdBadge ref={badgeRef} active={revealed} />
          <div className={styles.artboard}>
            <div ref={headerRef} className={styles.header}>
              <BrandLogo className={styles.logo} />
              <GoldButton to="/contact" className={styles.cta}>
                LET’S TALK
              </GoldButton>
            </div>
          </div>
        </div>
      </div>

      <h1 id="home-intro-title" className="visually-hidden">
        {`${BADGE_TEXT.name} ${BADGE_TEXT.surname} — ${BADGE_TEXT.roles.join(' & ')}`}
      </h1>

      <div className={`${styles.roles} ${styles.artboard}`} data-intro="roles">
        {ROLE_GROUPS.map((role) => (
          <RoleGroup key={role.number} role={role} />
        ))}
      </div>
    </section>
  )
}
