import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import knotUrl from '../../../assets/images/about/story-knot.webp'
import { OrbitCards, type OrbitGeometry } from '../../../components/OrbitCards/OrbitCards'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import styles from './AboutSkills.module.css'
import { SkillCard } from './SkillCard/SkillCard'
import { SKILLS, type Skill } from './skills'

gsap.registerPlugin(ScrollTrigger)

/** Orbit sizes per screen size (orbit units; the stage scales them to fit). */
const DESKTOP_GEOMETRY: OrbitGeometry = {
  radiusX: 560,
  radiusY: 230,
  rotation: -6,
  itemWidth: 320,
  itemHeight: 224,
  minItemWidth: 230,
}
const TABLET_GEOMETRY: OrbitGeometry = {
  radiusX: 430,
  radiusY: 245,
  rotation: -6,
  itemWidth: 320,
  itemHeight: 224,
  minItemWidth: 210,
}

/** Glowing light points on the orbit line. */
const LIGHTS = [18, 130, 212, 262, 300, 345].map((angle) => ({ key: `light-${angle}`, angle, content: null }))

const useMediaQuery = (query: string) =>
  useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
  )

/**
 * About "My Skills" (Figma "Group 114", node 251:94): MY SKILLS label and
 * "TOOLS & SKILLS I WORK WITH." on the left, a paragraph on the right, and
 * the eight skill cards orbiting the purple-and-gold knot below.
 *
 * As the section scrolls in (scrubbed, reversible): the label slides in from
 * the left, the heading lines rise in, then the paragraph; then the orbit
 * fades in and, once it is on screen, the cards spread out along the
 * glowing line and start orbiting (OrbitCards, adapted from React Bits
 * Orbit Images). Hovering — or tapping on touch screens — pauses the orbit
 * and lifts that card to the front. The centre knot is the About page's
 * shared knot, arriving from My Story (`SharedKnot`).
 *
 * Below 768px the cards are too small to read in orbit, so they stack in a
 * grid under the knot (proposed — not in Figma), revealing as they scroll in.
 * Reduced motion: everything in place, the orbit still.
 */
export function AboutSkills() {
  const sectionRef = useRef<HTMLElement>(null)
  const [orbitActive, setOrbitActive] = useState(false)
  const orbitLayout = useMediaQuery('(min-width: 768px)')
  const desktop = useMediaQuery('(min-width: 1200px)')

  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const q = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-skills="${name}"]`, section)

    const mm = gsap.matchMedia()
    mm.add(
      { motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)' },
      (context) => {
        if (context.conditions?.reduce) {
          setOrbitActive(true)
          return
        }
        const [header] = q('header')
        const [stage] = q('stage')

        // Label → heading lines → paragraph, while the header scrolls in.
        if (header) {
          const timeline = gsap.timeline({
            defaults: { ease: 'power3.out' },
            scrollTrigger: {
              trigger: header,
              start: 'clamp(top 88%)',
              end: 'clamp(bottom 52%)',
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          timeline.fromTo(q('label'), { autoAlpha: 0, x: -60 }, { autoAlpha: 1, x: 0, duration: 0.3 }, 0)
          q('line').forEach((line, index) => {
            timeline.fromTo(
              line,
              { autoAlpha: 0, yPercent: 60 },
              { autoAlpha: 1, yPercent: 0, duration: 0.3 },
              0.2 + index * 0.15,
            )
          })
          timeline.fromTo(q('text'), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 0.55)
        }

        // The knot and orbit fade in; once on screen the cards spread out and start orbiting.
        if (stage) {
          gsap.fromTo(
            stage,
            { autoAlpha: 0, scale: 0.94 },
            {
              autoAlpha: 1,
              scale: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: stage,
                start: 'clamp(top 92%)',
                end: 'clamp(top 62%)',
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          )
          ScrollTrigger.create({
            trigger: stage,
            start: 'clamp(top 70%)',
            once: true,
            onEnter: () => setOrbitActive(true),
          })
        }

        // Stacked cards (small screens) reveal one by one as they scroll in.
        for (const card of q('card')) {
          gsap.fromTo(
            card,
            { autoAlpha: 0, y: 36 },
            {
              autoAlpha: 1,
              y: 0,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: card,
                start: 'clamp(top 94%)',
                end: 'clamp(top 72%)',
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          )
        }
      },
    )

    const onOrientation = () => ScrollTrigger.refresh()
    window.addEventListener('orientationchange', onOrientation)
    return () => {
      window.removeEventListener('orientationchange', onOrientation)
      mm.revert()
    }
  }, [orbitLayout])

  // Where the shared knot (About page) ends up: it hands over to this copy on arrival, so the cards can
  // pass in front of and behind it. Hidden until then (and floating in step with the shared knot).
  const knot = (
    <div className={styles.knot} data-knot-slot="skills">
      <div data-knot-float="">
        <img src={knotUrl} alt="" width={1463} height={1075} loading="lazy" decoding="async" />
      </div>
    </div>
  )

  return (
    <section ref={sectionRef} className={styles.skills} aria-labelledby="about-skills-title">
      <div className={styles.header} data-skills="header">
        <div className={styles.titleBlock}>
          <div className={styles.label} data-skills="label">
            <SectionLabel>MY SKILLS</SectionLabel>
          </div>
          <h2 id="about-skills-title" className={styles.heading}>
            <span className={styles.line} data-skills="line">
              TOOLS &amp; SKILLS
            </span>{' '}
            <span className={styles.line} data-skills="line">
              <span className="text-gradient-gold">I WORK WITH.</span>
            </span>
          </h2>
        </div>
        <p className={styles.text} data-skills="text">
          I combine design, development, and creative tools to bring ideas to life. By exploring different
          techniques and technologies, I turn ideas into visually engaging, user-friendly digital experiences
          that balance creativity and functionality, from the initial concept to the final product.
        </p>
      </div>

      <div className={styles.stage} data-skills="stage">
        {orbitLayout ? (
          <OrbitCards<Skill>
            className={styles.orbit}
            items={SKILLS}
            getKey={(skill) => skill.number}
            renderItem={(skill) => <SkillCard skill={skill} />}
            geometry={desktop ? DESKTOP_GEOMETRY : TABLET_GEOMETRY}
            duration={70}
            depth={0.6}
            hoverScale={1.22}
            centerContent={knot}
            markers={LIGHTS.map((light) => ({ ...light, className: styles.dot }))}
            active={orbitActive}
            ariaLabel="Skills"
          />
        ) : (
          <>
            {knot}
            <ul className={styles.grid} aria-label="Skills">
              {SKILLS.map((skill) => (
                <li key={skill.number} className={styles.gridItem} data-skills="card">
                  <SkillCard skill={skill} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  )
}
