import { gsap } from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { ROUTES } from '../../../config/navigation'
import type { CaseStudy } from '../../../data/caseStudies/types'
import { useRootOutletContext } from '../../../layouts/RootLayout/rootOutletContext'
import type { ProjectDetail } from '../../../services/projectDetails'
import { padIndex } from '../../ProjectDetails/projectFormat'
import { MOTION_QUERY } from '../motion'
import styles from './CaseHero.module.css'

interface CaseHeroProps {
  project: ProjectDetail
  study: CaseStudy
  position: number | null
  total: number
}

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M19 12H5M11 6l-6 6 6 6" strokeLinecap="square" />
    </svg>
  )
}

export function CaseHero({ project, study, position, total }: CaseHeroProps) {
  const rootRef = useRef<HTMLElement>(null)
  const { isRevealed } = useRootOutletContext()
  const { hero } = study
  const initials = project.title
    .split(/[\s—-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const mm = gsap.matchMedia(root)
    mm.add(MOTION_QUERY, () => {
      gsap.set('[data-case="line"]', { yPercent: 110 })
      gsap.set('[data-case="fade"]', { autoAlpha: 0, y: 24 })
      gsap.set('[data-case="visual"]', { '--rise': '100%' })
      gsap.fromTo(
        '[data-case="visual"]',
        {
          '--side': (_: number, target: HTMLElement) => getComputedStyle(target).getPropertyValue('--side-start').trim(),
          '--round': '2rem',
        },
        {
          '--side': '0%',
          '--round': '0rem',
          ease: 'none',
          scrollTrigger: {
            trigger: '[data-case="stage"]',
            start: 'top 85%',
            end: 'top 12%',
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      )
      gsap.fromTo(
        '[data-case="media"]',
        { scale: 1.12, yPercent: -4 },
        {
          scale: 1,
          yPercent: 4,
          ease: 'none',
          scrollTrigger: { trigger: '[data-case="stage"]', start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )
      gsap.to('[data-case="title"]', {
        yPercent: -14,
        autoAlpha: 0.25,
        ease: 'none',
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom 30%', scrub: true },
      })
      if (!isRevealed) return
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .to('[data-case="line"]', { yPercent: 0, duration: 1.3, stagger: 0.12 })
        .to('[data-case="fade"]', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.06 }, 0.35)
        .to('[data-case="visual"]', { '--rise': '0%', duration: 1.6 }, 0.25)
    })
    return () => mm.revert()
  }, [isRevealed])

  return (
    <section ref={rootRef} className={styles.hero} aria-labelledby="case-title" id="case-intro">
      <div className={`container ${styles.top}`}>
        <Link to={ROUTES.project(project.slug)} className={styles.back} data-case="fade" viewTransition>
          <span className={styles.backIcon}>
            <BackIcon />
          </span>
          Project details
        </Link>
        {position !== null && (
          <p className={styles.index} data-case="fade">
            Case study <span className={styles.current}>{padIndex(position)}</span> / {padIndex(total)}
          </p>
        )}
      </div>

      <div className={`container ${styles.head}`} data-case="title">
        <div data-case="fade">
          <SectionLabel>{`Case study · ${project.title}`}</SectionLabel>
        </div>
        <h1 id="case-title" className={styles.title}>
          <span className={styles.mask}>
            <span className={styles.line} data-case="line">
              {hero.title[0]}
            </span>
          </span>
          <span className={styles.mask}>
            <span className={`${styles.line} ${styles.lineAccent}`} data-case="line">
              {hero.title[1]}
            </span>
          </span>
        </h1>
        <div className={styles.aside}>
          <p className={styles.lede} data-case="fade">
            {hero.lede}
          </p>
          <dl className={styles.facts}>
            {study.facts.map((fact) => (
              <div key={fact.label} className={styles.fact} data-case="fade">
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className={styles.stage} data-case="stage">
        <div className={styles.visual} data-case="visual" data-fit={hero.fit ?? 'cover'}>
          {hero.image ? (
            <img
              className={styles.media}
              src={hero.image.src}
              srcSet={hero.image.srcSet}
              sizes="100vw"
              width={hero.image.width}
              height={hero.image.height}
              alt={hero.image.alt}
              fetchPriority="high"
              decoding="async"
              draggable={false}
              data-case="media"
            />
          ) : (
            <div className={styles.monogram} data-case="media" aria-hidden="true">
              <span className={styles.grid} />
              <span className={styles.letters}>{initials}</span>
            </div>
          )}
          <span className={styles.scrim} aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}
