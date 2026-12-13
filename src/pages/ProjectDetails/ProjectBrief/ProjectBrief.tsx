import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { padIndex, type BriefRow } from '../projectFormat'
import styles from './ProjectBrief.module.css'

interface ProjectBriefProps {
  rows: BriefRow[]
}

export function ProjectBrief({ rows }: ProjectBriefProps) {
  return (
    <section className={styles.brief} aria-labelledby="project-brief">
      <div className="container">
        <header className={styles.header}>
          <div data-reveal="fade">
            <SectionLabel>The brief</SectionLabel>
          </div>
          <h2 id="project-brief" className={styles.title}>
            <span className={styles.mask}>
              <span className={styles.line} data-reveal="line">
                Why it exists,
              </span>
            </span>{' '}
            <span className={styles.mask}>
              <span className={`${styles.line} text-accent`} data-reveal="line">
                who it serves.
              </span>
            </span>
          </h2>
        </header>

        <ol className={styles.rows}>
          {rows.map((row, index) => (
            <li key={row.term} className={styles.row}>
              <span className={styles.rule} data-reveal="rule" aria-hidden="true" />
              <span className={styles.number} aria-hidden="true">
                [{padIndex(index + 1)}]
              </span>
              <h3 className={styles.term}>{row.term}</h3>
              <div className={styles.content} data-reveal="fade">
                {row.lead && <p className={styles.lead}>{row.lead}</p>}
                {row.list.length > 0 && (
                  <ul className={styles.list} aria-label={`${row.term} contributions`}>
                    {row.list.map((item) => (
                      <li key={item} className={styles.item}>
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
