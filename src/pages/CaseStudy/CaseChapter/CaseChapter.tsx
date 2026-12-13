import type { ReactNode } from 'react'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import type { CaseChapter as Chapter } from '../../../data/caseStudies/types'
import { padIndex } from '../../ProjectDetails/projectFormat'
import styles from './CaseChapter.module.css'

interface CaseChapterProps {
  chapter: Chapter
  index: number
  children: ReactNode
}

export function CaseChapter({ chapter, index, children }: CaseChapterProps) {
  const titleId = `${chapter.id}-title`
  return (
    <section
      id={chapter.id}
      className={styles.chapter}
      data-tone={chapter.tone ?? 'dark'}
      data-chapter={chapter.id}
      aria-labelledby={titleId}
    >
      <div className={`container ${styles.header}`}>
        <span className={styles.number} aria-hidden="true" data-reveal="fade">
          {padIndex(index)}
        </span>
        <div className={styles.titles}>
          <div data-reveal="fade">
            <SectionLabel className={styles.kicker}>{chapter.kicker}</SectionLabel>
          </div>
          <h2 id={titleId} className={styles.title}>
            <span className={styles.mask}>
              <span className={styles.line} data-reveal="line">
                {chapter.title[0]}
              </span>
            </span>{' '}
            <span className={styles.mask}>
              <span className={`${styles.line} ${styles.accent}`} data-reveal="line">
                {chapter.title[1]}
              </span>
            </span>
          </h2>
        </div>
        {chapter.intro && (
          <p className={styles.intro} data-reveal="fade">
            {chapter.intro}
          </p>
        )}
      </div>
      <div className={styles.body}>{children}</div>
    </section>
  )
}
