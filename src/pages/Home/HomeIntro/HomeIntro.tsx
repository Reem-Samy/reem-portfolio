import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { BrandLogo } from '../../../components/BrandLogo/BrandLogo'
import { GoldButton } from '../../../components/GoldButton/GoldButton'
import { BADGE_TEXT } from './IdBadge/badgeArtwork'
import { IdBadge, type IdBadgeHandle } from './IdBadge/IdBadge'
import styles from './HomeIntro.module.css'
import { RoleGroup } from './RoleGroup/RoleGroup'
import { ROLE_GROUPS } from './roles'

gsap.registerPlugin(ScrollTrigger)

interface HomeIntroProps {
  /** True once the preloader starts revealing the page. */
  revealed: boolean
}

/** Scroll distance of the pinned sequence, in viewport heights. */
const SCROLL_LENGTH = 3.2
/** Timeline positions (timeline seconds map onto the scroll distance). */
const TRANSFORM_DURATION = 1.2
const GROUP_START = 1.0
const GROUP_STAGGER = 0.95

/**
 * Home intro: Reem's interactive ID badge hanging from the top edge, the logo,
 * and the "LET'S TALK" button. Scrolling (pinned and scrubbed) lifts and
 * shrinks the badge while the background shifts, then reveals the four role
 * groups one after another. Scrolling back reverses everything.
 *
 * Reduced motion: no pinning or scrubbing — the final layout is shown directly.
 */
export function HomeIntro({ revealed }: HomeIntroProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const badgeRef = useRef<IdBadgeHandle>(null)

  // Scroll-driven sequence.
  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const mm = gsap.matchMedia()
    mm.add(
      { motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)' },
      (context) => {
        const finalBackground = section.querySelector('[data-intro="bg-final"]')
        const groups = gsap.utils.toArray<HTMLElement>('[data-role-group]', section)

        if (context.conditions?.reduce) {
          badgeRef.current?.setProgress(1)
          gsap.set(finalBackground, { opacity: 1 })
          return
        }

        const parts = (group: HTMLElement, name: string) =>
          group.querySelectorAll<HTMLElement>(`[data-part="${name}"]`)

        groups.forEach((group) => {
          gsap.set(
            [parts(group, 'number'), parts(group, 'title'), parts(group, 'accent'), parts(group, 'skill')],
            {
              autoAlpha: 0,
              y: 24,
            },
          )
          gsap.set(parts(group, 'rule'), { autoAlpha: 0, scaleY: 0 })
        })

        const state = { progress: 0 }
        const timeline = gsap.timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${window.innerHeight * SCROLL_LENGTH}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        })

        // Stage 2: the badge rises and shrinks; the background turns.
        timeline
          .to(
            state,
            {
              progress: 1,
              duration: TRANSFORM_DURATION,
              ease: 'power1.inOut',
              onUpdate: () => badgeRef.current?.setProgress(state.progress),
            },
            0,
          )
          .to(finalBackground, { opacity: 1, duration: TRANSFORM_DURATION, ease: 'none' }, 0)

        // Stage 3: groups in order; inside each, number → title → accent → rule → skills.
        groups.forEach((group, index) => {
          const at = GROUP_START + index * GROUP_STAGGER
          timeline
            .to(parts(group, 'number'), { autoAlpha: 1, y: 0, duration: 0.3 }, at)
            .to(parts(group, 'title'), { autoAlpha: 1, y: 0, duration: 0.35 }, at + 0.1)
            .to(parts(group, 'accent'), { autoAlpha: 1, y: 0, duration: 0.35 }, at + 0.2)
            .to(
              parts(group, 'rule'),
              { autoAlpha: 1, scaleY: 1, duration: 0.35, ease: 'power2.inOut' },
              at + 0.32,
            )
            .to(parts(group, 'skill'), { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.08 }, at + 0.42)
        })

        // Hold the finished layout briefly before the page scrolls on.
        timeline.to({}, { duration: 0.35 })
      },
    )

    return () => mm.revert()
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
      <div className={styles.background} aria-hidden="true" />
      <div
        className={`${styles.background} ${styles.backgroundFinal}`}
        data-intro="bg-final"
        aria-hidden="true"
      />

      <IdBadge ref={badgeRef} active={revealed} />

      <div className={styles.stage}>
        <h1 id="home-intro-title" className="visually-hidden">
          {`${BADGE_TEXT.name} ${BADGE_TEXT.surname} — ${BADGE_TEXT.roles.join(' & ')}`}
        </h1>

        <div ref={headerRef} className={styles.header}>
          <BrandLogo className={styles.logo} />
          <GoldButton to="/contact" className={styles.cta}>
            LET’S TALK
          </GoldButton>
        </div>

        <div className={styles.roles}>
          {ROLE_GROUPS.map((role) => (
            <RoleGroup key={role.number} role={role} />
          ))}
        </div>
      </div>
    </section>
  )
}
