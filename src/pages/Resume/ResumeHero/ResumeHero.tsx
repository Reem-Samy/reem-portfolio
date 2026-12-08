import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Fragment, useLayoutEffect, useRef } from 'react'
import portraitUrl from '../../../assets/images/brand/portrait-black.webp'
import { BrandAsterisk } from '../../../components/BrandAsterisk/BrandAsterisk'
import { Button } from '../../../components/Button/Button'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { ROUTES } from '../../../config/navigation'
import type { ResumeData } from '../../../data/resume'
import { useResumeUrl } from '../../../hooks/useResumeUrl'
import { useRootOutletContext } from '../../../layouts/RootLayout/rootOutletContext'
import styles from './ResumeHero.module.css'

gsap.registerPlugin(ScrollTrigger)

interface ResumeHeroProps {
  resume: ResumeData
}

export function ResumeHero({ resume }: ResumeHeroProps) {
  const rootRef = useRef<HTMLElement>(null)
  const { isRevealed } = useRootOutletContext()
  const resumeUrl = useResumeUrl()
  const city = resume.contact.location?.split(',')[0]?.trim()

  const lines = [
    [`Hi, I’m ${resume.firstName}.`],
    ['A creative', 'star', 'designer'],
    city ? ['based in', `accent:${city}.`] : ['& developer.'],
  ]

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-hero="${name}"]`, root)
      gsap.set(q('line'), { yPercent: 110 })
      gsap.set(q('label'), { autoAlpha: 0, clipPath: 'inset(0% 100% 0% 0%)' })
      gsap.set(q('fade'), { autoAlpha: 0, y: 24 })
      gsap.set(q('disc'), { scale: 0.4, autoAlpha: 0 })
      gsap.set(q('star-in'), { scale: 0.6, rotate: -120, autoAlpha: 0 })
      gsap.set(q('portrait'), { yPercent: 14, autoAlpha: 0 })
      if (!isRevealed) return
      gsap
        .timeline({ delay: 0.1, defaults: { ease: 'power4.out' } })
        .to(q('line'), { yPercent: 0, duration: 1.25, stagger: 0.11 }, 0)
        .to(q('disc'), { scale: 1, autoAlpha: 1, duration: 1.3, ease: 'expo.out' }, 0.15)
        .to(q('star-in'), { scale: 1, rotate: 0, autoAlpha: 1, duration: 1.6, ease: 'expo.out' }, 0.3)
        .to(q('portrait'), { yPercent: 0, autoAlpha: 1, duration: 1.2, ease: 'power3.out' }, 0.45)
        .to(q('label'), { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power3.out' }, 0.3)
        .to(q('fade'), { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out' }, 0.6)
    })
    return () => mm.revert()
  }, [isRevealed])

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        root.querySelector('[data-hero="star"]'),
        { rotate: 0 },
        {
          rotate: 360,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
        },
      )
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={rootRef} className={styles.hero} aria-labelledby="resume-title">
      <div className={`container ${styles.grid}`}>
        <div className={styles.copy}>
          <div data-hero="label">
            <SectionLabel>Resume</SectionLabel>
          </div>
          <h1 id="resume-title" className={styles.heading}>
            {lines.map((parts, index) => (
              <span key={index} className={styles.mask}>
                <span className={styles.line} data-hero="line">
                  {parts.map((part, partIndex) => (
                    <Fragment key={part}>
                      {partIndex > 0 && ' '}
                      {part === 'star' ? (
                        <BrandAsterisk className={styles.inlineStar} />
                      ) : part.startsWith('accent:') ? (
                        <span className="text-accent">{part.slice(7)}</span>
                      ) : (
                        part
                      )}
                    </Fragment>
                  ))}
                </span>
                {index < lines.length - 1 && ' '}
              </span>
            ))}
          </h1>

          <ul className={styles.disciplines} aria-label="Disciplines" data-hero="fade">
            {resume.disciplines.map((discipline) => (
              <li key={discipline}>{discipline}</li>
            ))}
          </ul>

          <p className={styles.text} data-hero="fade">
            {resume.objective}
          </p>

          <div className={styles.actions} data-hero="fade">
            <Button href={resumeUrl} download>
              Download resume
            </Button>
            <Button to={ROUTES.contact} variant="outline">
              Let’s talk
            </Button>
          </div>
        </div>

        <figure className={styles.figure}>
          <span className={styles.disc} data-hero="disc" aria-hidden="true" />
          <span className={styles.starWrap} data-hero="star-in" aria-hidden="true">
            <span className={styles.star} data-hero="star">
              <BrandAsterisk />
            </span>
          </span>
          <span className={styles.portraitClip}>
            <img
              className={styles.portrait}
              src={portraitUrl}
              alt={`Portrait of ${resume.fullName}`}
              width={1217}
              height={1168}
              data-hero="portrait"
            />
          </span>
        </figure>
      </div>
    </section>
  )
}
