import type { Skill } from '../skills'
import styles from './SkillCard.module.css'
import { SkillIcon } from './SkillIcon'

/**
 * One skill card (Figma image 212): dark violet glass with a neon violet
 * border and a gold rim light, a gold neon icon, the title, the list and the
 * number badge. Sizes follow the card's own width (container units), so the
 * same card works in the orbit and in the stacked grid.
 */
export function SkillCard({ skill }: { skill: Skill }) {
  return (
    <article
      className={styles.card}
      tabIndex={0}
      aria-label={`${skill.number} ${skill.title}: ${skill.items.join(', ')}`}
    >
      <div className={styles.body}>
        <span className={styles.number} aria-hidden="true">
          {skill.number}
        </span>
        <SkillIcon name={skill.icon} className={styles.icon} />
        <div className={styles.text}>
          <h3 className={styles.title}>{skill.title}</h3>
          <ul className={styles.list}>
            {skill.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  )
}
