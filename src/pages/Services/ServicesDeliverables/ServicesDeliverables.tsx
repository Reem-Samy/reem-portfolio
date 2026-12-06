import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { ServicesHeading } from '../shared/ServicesHeading'
import typeStyles from '../shared/Type.module.css'
import styles from './ServicesDeliverables.module.css'

interface ServicesDeliverablesProps {
  /** Every deliverable across the services, in order (from Supabase). */
  deliverables: string[]
}

/**
 * What's included: the deliverables, as large ruled rows numbered 01–05
 * beside the heading (in the reference's type: oversized heading, plain
 * rows). Each rule draws across and its text rises in with the scroll.
 */
export function ServicesDeliverables({ deliverables }: ServicesDeliverablesProps) {
  if (deliverables.length === 0) return null
  return (
    <section className={typeStyles.section} aria-labelledby="services-included-title">
      <div className={`container ${styles.grid}`}>
        <div className={typeStyles.titles}>
          <div data-reveal="fade">
            <SectionLabel>My deliverables</SectionLabel>
          </div>
          <ServicesHeading id="services-included-title" lines={['What’s', 'included?']} accent={[1]} />
        </div>

        <ol className={styles.list}>
          {deliverables.map((item, index) => (
            <li key={item} className={styles.item}>
              <span className={styles.rule} data-reveal="rule" aria-hidden="true" />
              <span className={styles.index} data-reveal="fade" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className={styles.mask}>
                <span className={styles.text} data-reveal="line">
                  {item}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
