import type { AudienceGroup, SectionHeading } from '../../../../data/showcase/types'
import { ShowcaseSection } from '../ShowcaseSection/ShowcaseSection'
import styles from './AudienceCards.module.css'

interface AudienceCardsProps {
  id: string
  heading: SectionHeading
  groups: AudienceGroup[]
}

export function AudienceCards({ id, heading, groups }: AudienceCardsProps) {
  return (
    <ShowcaseSection id={id} heading={heading}>
      <ul className={styles.grid}>
        {groups.map((group, index) => (
          <li key={group.title} className={styles.card} data-reveal="fade">
            <span className={styles.initial} aria-hidden="true">
              {group.title.charAt(0)}
            </span>
            <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
            <h3 className={styles.title}>{group.title}</h3>
            <p className={styles.need}>{group.need}</p>
          </li>
        ))}
      </ul>
    </ShowcaseSection>
  )
}
