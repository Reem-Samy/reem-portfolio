import { BrandAsterisk } from '../../../components/BrandAsterisk/BrandAsterisk'
import type { PolicyContext, PolicySection as PolicySectionData } from '../privacyPolicy'
import type { ReadingMode } from '../PrivacyModeSwitch/PrivacyModeSwitch'
import styles from './PrivacySection.module.css'

interface PrivacySectionProps {
  section: PolicySectionData
  number: string
  context: PolicyContext
  mode: ReadingMode
}

export function PrivacySection({ section, number, context, mode }: PrivacySectionProps) {
  const titleId = `${section.id}-title`

  return (
    <section id={section.id} className={styles.section} aria-labelledby={titleId} data-mode={mode}>
      <div className={styles.head}>
        <span className={styles.number} aria-hidden="true">
          {number}
        </span>
        <h2 id={titleId} className={styles.title} tabIndex={-1}>
          {section.title}
        </h2>
      </div>
      <span className={styles.rule} data-reveal="rule" aria-hidden="true" />
      <p className={styles.plain}>
        <span className={styles.plainLabel}>
          <BrandAsterisk className={styles.plainStar} />
          In plain words
        </span>
        <span className={styles.plainText}>{section.plain}</span>
      </p>
      <div className={styles.body} hidden={mode === 'plain'}>
        {section.body(context)}
      </div>
    </section>
  )
}
