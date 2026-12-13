import type { ReactNode, Ref } from 'react'
import { SectionLabel } from '../../../../components/SectionLabel/SectionLabel'
import type { SectionHeading } from '../../../../data/showcase/types'
import styles from './ShowcaseSection.module.css'

interface ShowcaseSectionProps {
  id: string
  heading: SectionHeading
  children: ReactNode
  tone?: 'dark' | 'deep' | 'paper'
  bleed?: boolean
  sectionRef?: Ref<HTMLElement>
  className?: string
  aside?: ReactNode
}

export function ShowcaseSection({
  id,
  heading,
  children,
  tone = 'dark',
  bleed = false,
  sectionRef,
  className,
  aside,
}: ShowcaseSectionProps) {
  const titleId = `${id}-title`
  return (
    <section
      ref={sectionRef}
      className={[styles.section, className].filter(Boolean).join(' ')}
      data-tone={tone}
      aria-labelledby={titleId}
    >
      <div className="container">
        <header className={styles.header}>
          <div className={styles.titles}>
            <div data-reveal="fade">
              <SectionLabel>{heading.label}</SectionLabel>
            </div>
            <h2 id={titleId} className={styles.title}>
              <span className={styles.mask}>
                <span className={styles.line} data-reveal="line">
                  {heading.title[0]}
                </span>
              </span>{' '}
              <span className={styles.mask}>
                <span className={`${styles.line} ${styles.accent}`} data-reveal="line">
                  {heading.title[1]}
                </span>
              </span>
            </h2>
          </div>
          {(heading.intro || aside) && (
            <div className={styles.side} data-reveal="fade">
              {heading.intro && <p className={styles.intro}>{heading.intro}</p>}
              {aside}
            </div>
          )}
        </header>
      </div>
      {bleed ? children : <div className="container">{children}</div>}
    </section>
  )
}
