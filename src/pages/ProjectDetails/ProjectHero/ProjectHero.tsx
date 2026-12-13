import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Fragment, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router'
import { BrandAsterisk } from '../../../components/BrandAsterisk/BrandAsterisk'
import { Button } from '../../../components/Button/Button'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { ROUTES } from '../../../config/navigation'
import { useRootOutletContext } from '../../../layouts/RootLayout/rootOutletContext'
import type { ProjectDetail } from '../../../services/projectDetails'
import { DeviceStage } from '../HeroStage/DeviceStage/DeviceStage'
import { PhoneStage } from '../HeroStage/PhoneStage/PhoneStage'
import { WatchStage } from '../HeroStage/WatchStage/WatchStage'
import type { Presentation } from '../presentation'
import { padIndex } from '../projectFormat'
import styles from './ProjectHero.module.css'

gsap.registerPlugin(ScrollTrigger)

interface ProjectHeroProps {
  project: ProjectDetail
  presentation: Presentation
  position: number | null
  total: number
}

const withStop = (title: string) => (/[.!?]$/.test(title) ? title : `${title}.`)

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M19 12H5M11 6l-6 6 6 6" strokeLinecap="square" />
    </svg>
  )
}

export function ProjectHero({ project, presentation, position, total }: ProjectHeroProps) {
  const rootRef = useRef<HTMLElement>(null)
  const { isRevealed } = useRootOutletContext()
  const { kind } = presentation
  const media = project.hero
  const { stage } = project
  const stageView =
    stage?.type === 'phone' ? (
      <PhoneStage frames={stage.frames} screen={stage.screen} title={project.title} />
    ) : stage?.type === 'device' ? (
      <DeviceStage
        device={stage.device}
        ratio={stage.ratio}
        screens={stage.screens}
        motion={stage.motion}
        title={project.title}
      />
    ) : stage?.type === 'watch' ? (
      <WatchStage screens={stage.screens} posters={stage.posters} title={project.title} />
    ) : null
  const mediaState = stageView ? 'stage' : media ? 'image' : 'none'
  const words = withStop(project.title).split(/\s+/)
  const tags = project.tags.filter((tag) => tag !== project.category?.name)
  const facts = [
    project.role && { term: 'Role', value: project.role },
    project.duration && { term: 'Duration', value: project.duration },
    project.year && { term: 'Year', value: String(project.year) },
    project.tools.length > 0 && { term: 'Tools', value: project.tools.map((tool) => tool.name).join(' · ') },
  ].filter((fact): fact is { term: string; value: string } => Boolean(fact))

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-hero="${name}"]`, root)
      const from: Record<string, gsap.TweenVars> = {
        line: { yPercent: 115 },
        label: { autoAlpha: 0, clipPath: 'inset(0% 100% 0% 0%)' },
        fade: { autoAlpha: 0, y: 22 },
        visual: { autoAlpha: 0, clipPath: 'inset(100% 0% 0% 0%)' },
        media: { scale: 1.22 },
        star: { autoAlpha: 0, scale: 0.4, rotate: -160 },
        fact: { autoAlpha: 0, y: 16 },
      }
      const to: [string, gsap.TweenVars, number][] = [
        ['line', { yPercent: 0, duration: 1.2, stagger: 0.08 }, 0],
        ['label', { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power3.out' }, 0.2],
        ['fade', { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' }, 0.45],
        ['visual', { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', clearProps: 'clipPath' }, 0.3],
        ['media', { scale: 1, duration: 1.8, ease: 'expo.out' }, 0.45],
        ['star', { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.5, ease: 'expo.out' }, 0.4],
        ['fact', { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.07, ease: 'power3.out' }, 0.8],
      ]
      for (const [name, vars] of Object.entries(from)) {
        const targets = q(name)
        if (targets.length) gsap.set(targets, vars)
      }
      if (isRevealed) {
        const timeline = gsap.timeline({ delay: 0.1, defaults: { ease: 'power4.out' } })
        for (const [name, vars, at] of to) {
          const targets = q(name)
          if (targets.length) timeline.to(targets, vars, at)
        }
      }

      const visual = root.querySelector<HTMLElement>('[data-hero="visual"]')
      const tilt = root.querySelector<HTMLElement>('[data-hero="tilt"]')
      if (kind === 'interface' && tilt && visual) {
        gsap.fromTo(
          tilt,
          { rotateX: 24, scale: 0.9, yPercent: -4 },
          {
            rotateX: 0,
            scale: 1,
            yPercent: 0,
            ease: 'none',
            scrollTrigger: { trigger: visual, start: 'top bottom', end: 'center 55%', scrub: true },
          },
        )
      }
      if (kind === 'identity' && tilt) {
        gsap.fromTo(
          tilt,
          { rotate: -5 },
          { rotate: 0, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom 40%', scrub: true } },
        )
      }
      if (kind === 'render' && tilt) {
        gsap.to(tilt, {
          yPercent: 12,
          scale: 1.08,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
        })
      }
      const ornament = root.querySelector<HTMLElement>('[data-hero="spin"]')
      if (ornament) {
        gsap.to(ornament, {
          rotate: 220,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
        })
      }
    })
    return () => mm.revert()
  }, [isRevealed, kind])

  return (
    <section
      ref={rootRef}
      className={styles.hero}
      data-kind={kind}
      data-media={mediaState}
      data-chrome={stage?.type === 'mockup' ? 'none' : undefined}
      data-stage={stage?.type === 'device' ? 'wide' : undefined}
      aria-labelledby="project-title"
    >
      <div className={`container ${styles.top}`}>
        <Link to={ROUTES.projects} className={styles.back} data-hero="fade" viewTransition>
          <span className={styles.backIcon}>
            <BackIcon />
          </span>
          All projects
        </Link>
        {position !== null && (
          <p className={styles.index} data-hero="fade">
            Project <span className={styles.indexCurrent}>{padIndex(position)}</span> / {padIndex(total)}
          </p>
        )}
      </div>

      <div className={`container ${styles.body}`}>
        <div className={styles.head}>
          <div data-hero="label">
            <SectionLabel>{project.category?.name ?? 'Project'}</SectionLabel>
          </div>
          <h1 id="project-title" className={styles.title}>
            {words.map((word, index) => (
              <Fragment key={`${word}-${index}`}>
                <span className={styles.mask}>
                  <span
                    className={index === words.length - 1 ? `${styles.line} text-accent` : styles.line}
                    data-hero="line"
                  >
                    {word}
                  </span>
                </span>
                {index < words.length - 1 && ' '}
              </Fragment>
            ))}
          </h1>
          {project.summary && (
            <p className={styles.summary} data-hero="fade">
              {project.summary}
            </p>
          )}
          {tags.length > 0 && (
            <ul className={styles.tags} data-hero="fade" aria-label="Project type">
              {tags.map((tag) => (
                <li key={tag} className={styles.tag}>
                  {tag}
                </li>
              ))}
            </ul>
          )}
          <div className={styles.caseLink} data-hero="fade">
            <Button to={ROUTES.caseStudy(project.slug)} cursor="Read">
              View full case study
            </Button>
          </div>
        </div>

        {stageView ? (
          <div className={styles.stage}>{stageView}</div>
        ) : media ? (
          <figure className={styles.visual} data-hero="visual">
            <div className={styles.tilt} data-hero="tilt">
              <div className={styles.frame}>
                <img
                  className={styles.image}
                  src={media.src}
                  alt={media.alt}
                  width={media.width ?? undefined}
                  height={media.height ?? undefined}
                  fetchPriority="high"
                  decoding="async"
                  draggable={false}
                  data-hero="media"
                />
              </div>
            </div>
          </figure>
        ) : (
          <div className={styles.ornament} data-kind={kind} aria-hidden="true">
            {kind === 'interface' && <span className={styles.wire} data-hero="star" />}
            {kind === 'render' && <span className={styles.rings} data-hero="star" />}
            {position !== null && <span className={styles.number}>{padIndex(position)}</span>}
            <span className={styles.star} data-hero="star">
              <span className={styles.starSpin} data-hero="spin">
                <BrandAsterisk />
              </span>
            </span>
          </div>
        )}
      </div>

      {facts.length > 0 && (
        <dl className={`container ${styles.facts}`}>
          {facts.map((fact) => (
            <div key={fact.term} className={styles.fact} data-hero="fact">
              <dt>{fact.term}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}
