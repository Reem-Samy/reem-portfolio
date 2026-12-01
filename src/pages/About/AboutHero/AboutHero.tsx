import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useLayoutEffect, useRef } from 'react'
import creativeMindUrl from '../../../assets/images/about/creative-mind.webp'
import portraitUrl from '../../../assets/images/about/portrait.webp'
import { GoldButton } from '../../../components/GoldButton/GoldButton'
import { GoldOutlineButton } from '../../../components/GoldOutlineButton/GoldOutlineButton'
import { ROUTES } from '../../../config/navigation'
import { useRootOutletContext } from '../../../layouts/RootLayout/rootOutletContext'
import styles from './AboutHero.module.css'

gsap.registerPlugin(ScrollTrigger)

/** The side-by-side (Figma) composition needs this much room; smaller screens stack. */
const WIDE_QUERY = '(min-width: 1200px) and (min-height: 600px)'
const STACKED_QUERY = '(max-width: 1199.98px), (max-height: 599.98px)'
/** Wide screens: the hero stays pinned for this many screen heights while the copy appears. */
const PIN_LENGTH = 0.9

/**
 * About hero (Figma "Group 116", node 251:66): "I DESIGN EXPERIENCES WITH
 * PURPOSE.", a short introduction, LET'S TALK and EXPLORE MY WORK on the
 * left; the portrait in its gold-edged frame and the handwritten "Creative
 * Mind Always Building" note on the right.
 *
 * The portrait and note are shown straight away. The copy appears with the
 * first scroll, in order (heading lines → introduction → LET'S TALK →
 * EXPLORE MY WORK), scrubbed and reversible: on wide screens while the hero
 * holds still (pinned), on stacked layouts as each part scrolls in.
 *
 * The note glows like a gold neon sign that slowly switches off and on
 * again; hovering it keeps it lit. Reduced motion: everything in place, the
 * sign steadily lit.
 */
export function AboutHero() {
  const { isRevealed } = useRootOutletContext()
  const sectionRef = useRef<HTMLElement>(null)
  const neonRef = useRef<HTMLDivElement>(null)
  /** Timed fallback reveal (when the page can't scroll); plays once the preloader has lifted. */
  const introRef = useRef<gsap.core.Tween | null>(null)
  const revealedRef = useRef(isRevealed)

  // The neon cycle only runs while the sign is on screen.
  useEffect(() => {
    const neon = neonRef.current
    if (!neon) return
    const observer = new IntersectionObserver(([entry]) => {
      neon.toggleAttribute('data-active', entry.isIntersecting)
    })
    observer.observe(neon)
    return () => observer.disconnect()
  }, [])

  // The timed fallback waits for the preloader to lift.
  useEffect(() => {
    revealedRef.current = isRevealed
    if (!isRevealed) return
    const call = gsap.delayedCall(0.3, () => introRef.current?.play())
    return () => {
      call.kill()
    }
  }, [isRevealed])

  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const q = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-hero="${name}"]`, section)
    const steps = [...q('line'), ...q('text'), ...q('primary'), ...q('secondary')]
    if (steps.length === 0) return

    const hidden = { autoAlpha: 0, y: 34 }
    const shown = { autoAlpha: 1, y: 0, ease: 'power3.out' }

    const mm = gsap.matchMedia()
    mm.add(
      { wide: WIDE_QUERY, stacked: STACKED_QUERY, reduce: '(prefers-reduced-motion: reduce)' },
      (context) => {
        const { wide, reduce } = context.conditions ?? {}
        if (reduce) return

        if (wide) {
          // One timeline over the pinned distance: each part starts as the previous one is well under way.
          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: () => `+=${window.innerHeight * PIN_LENGTH}`,
              pin: true,
              // Lenis already smooths the scroll, so the timeline follows it directly.
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          const at = [0, 0.22, 0.44, 1.05, 1.6, 1.9]
          steps.forEach((step, index) => {
            timeline.fromTo(step, hidden, { ...shown, duration: 0.9 }, at[index] ?? at.at(-1))
          })
          // Hold the finished layout briefly before the page moves on.
          timeline.to({}, { duration: 0.4 })
          return
        }

        // Stacked, with too little page to scroll (the whole hero already fits): play the same
        // sequence once instead, so the copy never stays hidden.
        if (ScrollTrigger.maxScroll(window) < window.innerHeight * 0.25) {
          const intro = gsap.fromTo(steps, hidden, { ...shown, duration: 0.9, stagger: 0.18, paused: true })
          introRef.current = intro
          if (revealedRef.current) intro.play()
          return () => {
            introRef.current = null
          }
        }

        // Stacked: each part reveals as it scrolls in, in order. Parts already on screen start with
        // the first scroll, a little after one another, and every range ends within the page.
        const docTop = (element: HTMLElement) => {
          let top = 0
          for (let el: HTMLElement | null = element; el; el = el.offsetParent as HTMLElement | null) {
            top += el.offsetTop
          }
          return top
        }
        const range = (index: number) => {
          const height = window.innerHeight
          const max = ScrollTrigger.maxScroll(window)
          let start = 0
          for (let i = 0; i <= index; i++) {
            const own = Math.max(0, docTop(steps[i]) - height * 0.92)
            start = i === 0 ? own : Math.max(own, start + height * 0.06)
          }
          const end = Math.min(start + height * 0.22, max)
          return { start: Math.min(start, end - 1), end }
        }
        steps.forEach((step, index) => {
          gsap.fromTo(step, hidden, {
            ...shown,
            scrollTrigger: {
              trigger: step,
              start: () => range(index).start,
              end: () => range(index).end,
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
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
    <section ref={sectionRef} className={styles.hero} aria-labelledby="about-hero-title">
      <div className={styles.stage}>
        <div className={styles.copy}>
          <h1 id="about-hero-title" className={styles.heading}>
            <span className={styles.line} data-hero="line">
              I DESIGN
            </span>{' '}
            <span className={styles.line} data-hero="line">
              EXPERIENCES
            </span>{' '}
            <span className={styles.line} data-hero="line">
              WITH <span className="text-gradient-gold">PURPOSE.</span>
            </span>
          </h1>
          <p className={styles.text} data-hero="text">
            I’m Reem Mohamed Samy, a UI/UX Designer, Frontend Developer, and a Digital Arts &amp; Design
            student. I create digital experiences that blend creativity, functionality, and emotion.
          </p>
          <div className={styles.actions}>
            <div data-hero="primary">
              <GoldButton to={ROUTES.contact}>LET’S TALK</GoldButton>
            </div>
            <div data-hero="secondary">
              <GoldOutlineButton to={ROUTES.projects}>EXPLORE MY WORK</GoldOutlineButton>
            </div>
          </div>
        </div>

        <div className={styles.visual}>
          <div className={styles.portrait}>
            <div className={styles.portraitClip}>
              <img
                src={portraitUrl}
                alt="Portrait of Reem Mohamed Samy"
                width={1254}
                height={1254}
                fetchPriority="high"
                decoding="async"
              />
            </div>
          </div>

          {/* Handwritten note as a gold neon sign: the tube itself plus two glow layers that switch on and off. */}
          <div ref={neonRef} className={styles.neon} role="img" aria-label="Creative mind, always building">
            <img className={styles.neonTube} src={creativeMindUrl} alt="" width={640} height={1044} />
            <img className={styles.neonLit} src={creativeMindUrl} alt="" width={640} height={1044} />
            <img className={styles.neonHalo} src={creativeMindUrl} alt="" width={640} height={1044} />
            <img className={styles.neonBloom} src={creativeMindUrl} alt="" width={640} height={1044} />
          </div>
        </div>
      </div>
    </section>
  )
}
