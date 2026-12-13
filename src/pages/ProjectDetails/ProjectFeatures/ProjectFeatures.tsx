import type { CSSProperties } from 'react'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import type { ProjectFeature } from '../../../data/showcase/types'
import { padIndex } from '../projectFormat'
import styles from './ProjectFeatures.module.css'

interface ProjectFeaturesProps {
  features: ProjectFeature[]
}

export function ProjectFeatures({ features }: ProjectFeaturesProps) {
  return (
    <section className={styles.features} aria-labelledby="project-features">
      <div className="container">
        <header className={styles.header}>
          <div data-reveal="fade">
            <SectionLabel>Key features</SectionLabel>
          </div>
          <h2 id="project-features" className={styles.title}>
            <span className={styles.mask}>
              <span className={styles.line} data-reveal="line">
                What it <span className="text-accent">does.</span>
              </span>
            </span>
          </h2>
        </header>
        <ul className={styles.grid} style={{ '--count': features.length } as CSSProperties}>
          {features.map((feature, index) => (
            <li key={feature.title} className={styles.card} data-reveal="fade">
              <span className={styles.number} aria-hidden="true">
                {padIndex(index + 1)}
              </span>
              <h3 className={styles.name}>{feature.title}</h3>
              {feature.detail && <p className={styles.detail}>{feature.detail}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
