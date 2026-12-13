import { useState } from 'react'
import { DotArt } from '../../../components/DotArt/DotArt'
import { FALLBACK_ART, SKILL_ART } from '../../../components/DotArt/illustrations'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { SOFT_SKILLS } from '../../../data/skills'
import styles from './SoftSkills.module.css'

export function SoftSkills() {
  const [hovered, setHovered] = useState<number | null>(null)

  return (
    <section className={`container ${styles.section}`} aria-labelledby="soft-skills-title">
      <div className={styles.head}>
        <SectionLabel>Beyond the software</SectionLabel>
        <h2 id="soft-skills-title" className={styles.heading}>
          <span className={styles.mask}>
            <span data-reveal="line">How I</span>
          </span>{' '}
          <span className={styles.mask}>
            <span className="text-accent" data-reveal="line">
              work.
            </span>
          </span>
        </h2>
      </div>
      <ul className={styles.grid}>
        {SOFT_SKILLS.map((skill, index) => (
          <li
            key={skill.title}
            className={styles.card}
            data-reveal="fade"
            data-active={hovered === index || undefined}
            tabIndex={0}
            onPointerEnter={() => setHovered(index)}
            onPointerLeave={() => setHovered(null)}
            onFocus={() => setHovered(index)}
            onBlur={() => setHovered(null)}
          >
            <span className={styles.art} aria-hidden="true">
              <DotArt shapes={SKILL_ART[skill.art] ?? FALLBACK_ART} active={hovered === index} revealDelay={index * 0.15} fit={0.8} />
            </span>
            <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
            <h3 className={styles.title}>{skill.title}</h3>
            <p className={styles.summary}>{skill.summary}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
