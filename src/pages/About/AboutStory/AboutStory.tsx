import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef } from 'react'
import { GoldOutlineButton } from '../../../components/GoldOutlineButton/GoldOutlineButton'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { useAsyncData } from '../../../hooks/useAsyncData'
import { fetchResumeUrl } from '../../../services/profile'
import styles from './AboutStory.module.css'

gsap.registerPlugin(ScrollTrigger)

/**
 * A resume PDF bundled with the site: drop it in `src/assets/resume/` and the
 * button picks it up (a link in Supabase `site_profile.cv_url` takes priority).
 */
const bundledResume = Object.values(
  import.meta.glob<string>('../../../assets/resume/*.pdf', { eager: true, query: '?url', import: 'default' }),
)[0]

const WIDE_QUERY = '(min-width: 1200px) and (min-height: 600px)'
const STACKED_QUERY = '(max-width: 1199.98px), (max-height: 599.98px)'

/**
 * About "My Story" (Figma "Group 115", node 251:81): the MY STORY label and
 * the ribbon knot on the left; "A CREATIVE MIND WITH A BIGGER VISION.", two
 * paragraphs and DOWNLOAD RESUME on the right.
 *
 * The knot itself is the About page's shared knot (`SharedKnot`), which
 * glides in over this section and on to the My Skills orbit; this section
 * only marks where it lands (`data-knot-slot="story"`).
 *
 * While the section rises into place (scrubbed, reversible): the label
 * slides in from the left, then the heading lines, the paragraphs and the
 * button rise in, in order. Stacked layouts (tablet / mobile): each part
 * reveals as it reaches the screen. Reduced motion: everything in place.
 */
export function AboutStory() {
  const sectionRef = useRef<HTMLElement>(null)
  const resume = useAsyncData(fetchResumeUrl, 'resume-url')
  const resumeUrl = (resume.status === 'ready' ? resume.data : null) ?? bundledResume ?? null

  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const q = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-story="${name}"]`, section)
    const steps = [...q('line'), ...q('text'), ...q('button')]
    const hidden = { autoAlpha: 0, y: 30 }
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
              start: 'top bottom',
              // clamp() keeps the end within the page, so the sequence always completes.
              end: 'clamp(bottom bottom)',
              // Lenis already smooths the scroll, so the timeline follows it directly.
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          // The shared knot (About page) glides in over this same scroll distance; meanwhile
          // the label slides in from the left…
          timeline
            .to({}, { duration: 1 }, 0)
            .fromTo(
              q('label'),
              { autoAlpha: 0, x: -60 },
              { autoAlpha: 1, x: 0, duration: 0.22, ease: 'power3.out' },
              0.32,
            )
          // …then the heading lines, paragraphs and button, one after another.
          steps.forEach((step, index) => {
            timeline.fromTo(step, hidden, { ...shown, duration: 0.18 }, 0.45 + index * 0.07)
          })
          return
        }

        // Stacked: each part reveals as it reaches the screen (top to bottom keeps the order).
        const reveal = (target: HTMLElement, from: gsap.TweenVars) =>
          gsap.fromTo(target, from, {
            autoAlpha: 1,
            x: 0,
            y: 0,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: target,
              start: 'clamp(top 94%)',
              end: 'clamp(top 70%)',
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
        for (const label of q('label')) reveal(label, { autoAlpha: 0, x: -40 })
        for (const step of steps) reveal(step, hidden)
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
    <section ref={sectionRef} className={styles.story} aria-labelledby="about-story-title">
      <div className={styles.stage}>
        <div className={styles.label} data-story="label">
          <SectionLabel>MY STORY</SectionLabel>
        </div>

        {/* Where the shared knot (About page) lands in this section. */}
        <div className={styles.knot} data-knot-slot="story" aria-hidden="true" />

        <div className={styles.copy}>
          <h2 id="about-story-title" className={styles.heading}>
            <span className={styles.line} data-story="line">
              A CREATIVE MIND
            </span>{' '}
            <span className={styles.line} data-story="line">
              WITH A <span className={`${styles.goldTop} text-gradient-gold`}>BIGGER</span>
            </span>{' '}
            <span className={styles.line} data-story="line">
              <span className={`${styles.goldBottom} text-gradient-gold`}>VISION.</span>
            </span>
          </h2>
          <p className={`${styles.text} ${styles.textFirst}`} data-story="text">
            I’ve always been passionate about the intersection of creativity and technology. I love exploring
            new styles, tools, and ideas to turn concepts into meaningful digital experiences.
          </p>
          <p className={styles.text} data-story="text">
            Through my work, I aim to create visually appealing, user-friendly interfaces that not only look
            great but also solve real problems and make a positive impact. I’m constantly learning,
            experimenting, and challenging myself to grow as both a designer and developer.
          </p>
          <div className={styles.button} data-story="button">
            {resumeUrl ? (
              <GoldOutlineButton href={resumeUrl} download>
                DOWNLOAD RESUME
              </GoldOutlineButton>
            ) : (
              <GoldOutlineButton download title="Resume coming soon">
                DOWNLOAD RESUME
              </GoldOutlineButton>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
