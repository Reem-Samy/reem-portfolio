import { Button } from '../../../components/Button/Button'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import type { ProjectLink } from '../../../services/projectDetails'
import { padIndex } from '../projectFormat'
import styles from './ProjectOutcome.module.css'

interface ProjectOutcomeProps {
  outcome: string | null
  deliverables: string[]
  links: ProjectLink[]
}

export function ProjectOutcome({ outcome, deliverables, links }: ProjectOutcomeProps) {
  return (
    <section className={styles.outcome} aria-labelledby="project-outcome">
      <div className={`container ${styles.grid}`}>
        <div className={styles.statement}>
          <div data-reveal="fade">
            <SectionLabel>{outcome ? 'The outcome' : 'Deliverables'}</SectionLabel>
          </div>
          <h2 id="project-outcome" className="visually-hidden">
            {outcome ? 'The outcome' : 'Deliverables'}
          </h2>
          {outcome && (
            <p className={styles.quote} data-reveal="fade">
              <span className={styles.mark} aria-hidden="true">
                “
              </span>
              {outcome}
            </p>
          )}
          {links.length > 0 && (
            <div className={styles.links} data-reveal="fade">
              {links.map((link, index) => (
                <Button key={link.kind} href={link.url} variant={index === 0 ? 'primary' : 'outline'}>
                  {link.label}
                </Button>
              ))}
            </div>
          )}
        </div>

        {deliverables.length > 0 && (
          <div className={styles.deliverables}>
            {outcome && (
              <h3 className={styles.listTitle} data-reveal="fade">
                Deliverables
              </h3>
            )}
            <ol className={styles.list}>
              {deliverables.map((item, index) => (
                <li key={item} className={styles.item}>
                  <span className={styles.rule} data-reveal="rule" aria-hidden="true" />
                  <span className={styles.number} aria-hidden="true">
                    {padIndex(index + 1)}
                  </span>
                  <span className={styles.name} data-reveal="fade">
                    {item}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  )
}
