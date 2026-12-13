import type { Fact, SectionHeading } from '../../../../data/showcase/types'
import { ShowcaseSection } from '../ShowcaseSection/ShowcaseSection'
import styles from './FactList.module.css'

interface FactListProps {
  id: string
  heading: SectionHeading
  facts: Fact[]
}

export function FactList({ id, heading, facts }: FactListProps) {
  return (
    <ShowcaseSection id={id} heading={heading} tone="paper">
      <ol className={styles.list}>
        {facts.map((fact, index) => (
          <li key={fact.text} className={styles.fact} data-reveal="fade">
            <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
            <p className={styles.text}>{fact.text}</p>
            {fact.source && <p className={styles.source}>Source: {fact.source}</p>}
          </li>
        ))}
      </ol>
    </ShowcaseSection>
  )
}
