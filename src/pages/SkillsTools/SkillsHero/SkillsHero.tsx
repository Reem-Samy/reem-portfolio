import { gsap } from 'gsap'
import { useLayoutEffect, useRef, type CSSProperties, type PointerEvent } from 'react'
import { DotArt } from '../../../components/DotArt/DotArt'
import { HERO_ART } from '../../../components/DotArt/illustrations'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { DISCIPLINES, TOOLS } from '../../../data/skills'
import { BrandLogo } from '../../Resume/ResumeTools/BrandLogo'
import styles from './SkillsHero.module.css'

interface SkillsHeroProps {
  revealed: boolean
}

const INNER = 4
const pad = (value: number) => String(value).padStart(2, '0')
const TITLE = [
  ['Skills', false],
  ['& tools.', true],
] as const

export function SkillsHero({ revealed }: SkillsHeroProps) {
  const rootRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const inner = TOOLS.slice(0, INNER)
  const outer = TOOLS.slice(INNER)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const letters = root.querySelectorAll('[data-hero="letter"]')
      const fades = root.querySelectorAll('[data-hero="fade"]')
      const orbits = root.querySelectorAll('[data-hero="orbit"]')
      const logos = root.querySelectorAll('[data-hero="logo"]')
      if (!revealed) {
        gsap.set(letters, { yPercent: 115 })
        gsap.set(fades, { autoAlpha: 0, y: 18 })
        gsap.set(orbits, { scale: 0.6, autoAlpha: 0 })
        gsap.set(logos, { scale: 0, autoAlpha: 0 })
        return
      }
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .fromTo(letters, { yPercent: 115 }, { yPercent: 0, duration: 1.2, stagger: 0.035 })
        .fromTo(fades, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 0.35)
        .fromTo(orbits, { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.6, stagger: 0.15 }, 0.2)
        .fromTo(
          logos,
          { scale: 0, autoAlpha: 0 },
          { scale: 1, autoAlpha: 1, duration: 0.9, stagger: 0.06, ease: 'back.out(2)' },
          0.7,
        )

      gsap.to(root.querySelector('[data-hero="stage"]'), {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
      })
    })
    return () => mm.revert()
  }, [revealed])

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current
    if (!stage || event.pointerType === 'touch') return
    const rect = stage.getBoundingClientRect()
    stage.style.setProperty('--tilt-x', (((event.clientY - rect.top) / rect.height) * 2 - 1).toFixed(3))
    stage.style.setProperty('--tilt-y', (((event.clientX - rect.left) / rect.width) * 2 - 1).toFixed(3))
  }

  const handlePointerLeave = () => {
    stageRef.current?.style.setProperty('--tilt-x', '0')
    stageRef.current?.style.setProperty('--tilt-y', '0')
  }

  const ring = (tools: typeof TOOLS, name: 'inner' | 'outer') => (
    <div className={styles.orbitWrap} data-hero="orbit">
    <ul className={`${styles.orbit} ${styles[name]}`} aria-label={name === 'inner' ? 'Design tools' : 'Development tools'}>
      {tools.map((tool, index) => (
        <li
          key={tool.id}
          className={styles.slot}
          style={{ '--angle': `${(360 / tools.length) * index + (name === 'outer' ? 18 : 0)}deg` } as CSSProperties}
        >
          <span className={styles.logo} tabIndex={0} aria-label={`${tool.name}: ${tool.use}`}>
            <span className={styles.logoFace} data-hero="logo">
              <BrandLogo brand={tool.id} className={styles.mark} />
            </span>
            <span className={styles.tip} aria-hidden="true">
              {tool.name}
            </span>
          </span>
        </li>
      ))}
    </ul>
    </div>
  )

  return (
    <section ref={rootRef} className={`container ${styles.hero}`} aria-labelledby="skills-title">
      <div className={styles.copy}>
        <div data-hero="fade">
          <SectionLabel>What I work with</SectionLabel>
        </div>
        <h1 id="skills-title" className={styles.title} aria-label="Skills & tools.">
          {TITLE.map(([line, accent]) => (
            <span key={line} className={styles.line} aria-hidden="true">
              {Array.from(line).map((letter, index) => (
                <span key={`${letter}-${index}`} className={styles.mask}>
                  <span className={accent ? `${styles.letter} text-accent` : styles.letter} data-hero="letter">
                    {letter === ' ' ? ' ' : letter}
                  </span>
                </span>
              ))}
            </span>
          ))}
        </h1>
        <p className={styles.intro} data-hero="fade">
          Design and code sit side by side in my work. These are the disciplines I practise, the software behind them,
          and how each tool connects to the work it makes possible.
        </p>
        <dl className={styles.stats} data-hero="fade">
          <div>
            <dt>Disciplines</dt>
            <dd>{pad(DISCIPLINES.length)}</dd>
          </div>
          <div>
            <dt>Tools</dt>
            <dd>{pad(TOOLS.length)}</dd>
          </div>
          <div>
            <dt>Skills</dt>
            <dd>{pad(new Set(DISCIPLINES.flatMap((item) => item.skills)).size)}</dd>
          </div>
        </dl>
      </div>

      <div className={styles.stageWrap} data-hero="stage">
        <div
          ref={stageRef}
          className={styles.stage}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <div className={styles.core}>
            <DotArt shapes={HERO_ART} reveal="view" revealDelay={0.4} fit={0.9} />
          </div>
          {ring(inner, 'inner')}
          {ring(outer, 'outer')}
        </div>
      </div>
    </section>
  )
}
