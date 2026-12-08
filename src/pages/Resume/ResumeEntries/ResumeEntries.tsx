import type { ReactNode } from 'react'
import { SectionHead } from '../shared/SectionHead'
import section from '../shared/Section.module.css'
import styles from './ResumeEntries.module.css'

export interface EntryRow {
  key: string
  marker: ReactNode
  title: string
  meta: string
  description?: string | null
  aside?: string | null
  action?: { label: string; href: string } | null
}

interface ResumeEntriesProps {
  id: string
  title: string
  subtitle: string
  rows: EntryRow[]
  markerStyle?: 'number' | 'logo'
}

export function ResumeEntries({ id, title, subtitle, rows, markerStyle = 'number' }: ResumeEntriesProps) {
  return (
    <section className={section.section} aria-labelledby={id}>
      <div className={section.inner}>
        <SectionHead id={id} title={title} subtitle={subtitle} />
        <ol className={styles.list}>
          {rows.map((row) => (
            <li key={row.key} className={styles.row} data-entry>
              <span className={styles.marker} data-marker={markerStyle} data-entry-marker aria-hidden="true">
                {row.marker}
              </span>
              <div className={styles.main}>
                <h3 className={styles.title}>{row.title}</h3>
                <p className={styles.meta}>{row.meta}</p>
                {row.description && <p className={styles.description}>{row.description}</p>}
              </div>
              <div className={styles.side}>
                {row.aside && <p className={styles.aside}>{row.aside}</p>}
                {row.action && (
                  <a className={styles.action} href={row.action.href} target="_blank" rel="noreferrer noopener">
                    {row.action.label}
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
