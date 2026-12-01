import type { CSSProperties } from 'react'
import type { RoleGroupData } from '../roles'
import styles from './RoleGroup.module.css'

interface RoleGroupProps {
  role: RoleGroupData
}

/** Converts a Figma point into custom properties the desktop layout positions from. */
const at = (name: string, [x, y]: readonly [number, number]) => ({ [`--${name}-x`]: x, [`--${name}-y`]: y })

/**
 * One professional role: gold number, white title, gold accent word, glowing
 * gold rule, and the supporting skills. Parts carry `data-part` so the intro
 * timeline can reveal them one after another.
 */
export function RoleGroup({ role }: RoleGroupProps) {
  const { layout } = role
  const style = {
    ...at('number', layout.number),
    ...at('heading', layout.heading),
    ...at('rule', layout.rule),
    ...at('skills', layout.skills),
  } as CSSProperties
  const accentClass = role.accentGradient === 'gold-soft' ? 'text-gradient-gold-soft' : 'text-gradient-gold'

  return (
    <article className={styles.group} style={style} data-role-group>
      <p className={styles.number} data-part="number">
        {role.number}
      </p>
      <h2 className={styles.heading}>
        <span className={styles.title} data-part="title">
          {role.title}
        </span>
        <span className={`${styles.accent} ${accentClass}`} data-part="accent">
          {role.accent}
        </span>
      </h2>
      <span className={styles.rule} data-part="rule" aria-hidden="true" />
      <ul className={styles.skills}>
        {role.skills.map((skill) => (
          <li key={skill} data-part="skill">
            {skill}
          </li>
        ))}
      </ul>
    </article>
  )
}
