import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { DotArt } from '../../../components/DotArt/DotArt'
import { FALLBACK_ART, SKILL_ART } from '../../../components/DotArt/illustrations'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { DISCIPLINES, TOOLS } from '../../../data/skills'
import { BrandLogo } from '../../Resume/ResumeTools/BrandLogo'
import styles from './SkillChapters.module.css'

gsap.registerPlugin(ScrollTrigger)

const pad = (value: number) => String(value).padStart(2, '0')
const toolName = (id: string) => TOOLS.find((tool) => tool.id === id)?.name ?? id

export function SkillChapters() {
  const rootRef = useRef<HTMLElement>(null)
  const [current, setCurrent] = useState(0)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const chapters = gsap.utils.toArray<HTMLElement>('[data-chapter]', root)
    const triggers = chapters.map((chapter, index) =>
      ScrollTrigger.create({
        trigger: chapter,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => {
          if (self.isActive) setCurrent(index)
        },
      }),
    )
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      chapters.forEach((chapter) => {
        const number = chapter.querySelector('[data-part="number"]')
        const lines = chapter.querySelectorAll('[data-part="line"]')
        const fades = chapter.querySelectorAll('[data-part="fade"]')
        const chips = chapter.querySelectorAll('[data-part="chip"]')
        const rule = chapter.querySelector('[data-part="rule"]')
        const art = chapter.querySelector('[data-part="art"]')
        const enter = { trigger: chapter, start: 'top 72%', once: true }

        gsap.fromTo(number, { '--fill': '0%' }, { '--fill': '100%', ease: 'none', scrollTrigger: { trigger: chapter, start: 'top 80%', end: 'top 25%', scrub: true } })
        gsap.fromTo(lines, { yPercent: 110 }, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: enter })
        gsap.fromTo(fades, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.15, scrollTrigger: enter })
        gsap.fromTo(
          chips,
          { autoAlpha: 0, y: 18, clipPath: 'inset(0% 100% 0% 0%)' },
          { autoAlpha: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'expo.out', stagger: 0.06, delay: 0.3, scrollTrigger: enter },
        )
        gsap.fromTo(rule, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: chapter, start: 'top 75%', end: 'top 35%', scrub: true } })
        gsap.fromTo(art, { yPercent: 10, rotate: -2 }, { yPercent: -10, rotate: 2, ease: 'none', scrollTrigger: { trigger: chapter, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
    })
    return () => {
      triggers.forEach((trigger) => trigger.kill())
      mm.revert()
    }
  }, [])

  return (
    <section ref={rootRef} className={styles.section} aria-labelledby="disciplines-title">
      <div className={`container ${styles.head}`}>
        <SectionLabel>Disciplines</SectionLabel>
        <h2 id="disciplines-title" className={styles.heading}>
          <span className={styles.mask}>
            <span data-reveal="line">Seven ways I</span>
          </span>{' '}
          <span className={styles.mask}>
            <span className="text-accent" data-reveal="line">
              shape an idea.
            </span>
          </span>
        </h2>
      </div>

      <nav className={styles.progress} aria-label="Disciplines">
        <ol>
          {DISCIPLINES.map((discipline, index) => (
            <li key={discipline.id}>
              <a
                href={`#skill-${discipline.id}`}
                data-current={index === current || undefined}
                aria-current={index === current ? 'true' : undefined}
              >
                <span>{pad(index + 1)}</span>
                <span className={styles.progressLabel}>{discipline.title}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <ol className={styles.chapters}>
        {DISCIPLINES.map((discipline, index) => (
          <li
            key={discipline.id}
            id={`skill-${discipline.id}`}
            className={`container ${styles.chapter}`}
            data-chapter=""
            data-flip={index % 2 === 1 || undefined}
          >
            <div className={styles.text}>
              <span className={styles.number} data-part="number" aria-hidden="true" style={{ '--fill': '0%' } as CSSProperties}>
                {pad(index + 1)}
              </span>
              <h3 className={styles.title}>
                {discipline.title.split(' ').map((word, wordIndex) => (
                  <span key={`${word}-${wordIndex}`} className={styles.mask}>
                    <span data-part="line">{word}</span>
                  </span>
                ))}
              </h3>
              <p className={styles.summary} data-part="fade">
                {discipline.summary}
              </p>
              <ul className={styles.chips} aria-label={`${discipline.title} skills`}>
                {discipline.skills.map((skill) => (
                  <li key={skill} className={styles.chip} data-part="chip">
                    {skill}
                  </li>
                ))}
              </ul>
              <div className={styles.tools} data-part="fade">
                <span className={styles.toolsLabel}>Built with</span>
                <ul aria-label={`Tools for ${discipline.title}`}>
                  {discipline.tools.map((tool) => (
                    <li key={tool} className={styles.tool}>
                      <BrandLogo brand={tool} className={styles.toolMark} />
                      <span>{toolName(tool)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <span className={styles.rule} data-part="rule" aria-hidden="true" />

            <figure className={styles.figure} data-part="art">
              <span className={styles.frame} aria-hidden="true">
                <DotArt shapes={SKILL_ART[discipline.art] ?? FALLBACK_ART} active={index === current} fit={0.84} />
              </span>
              <figcaption className={styles.caption}>
                Fig. {pad(index + 1)} <span>{discipline.title}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ol>
    </section>
  )
}
