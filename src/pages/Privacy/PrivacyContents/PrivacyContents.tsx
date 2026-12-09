import { useRef, type MouseEvent } from 'react'
import type { PolicySection } from '../privacyPolicy'
import styles from './PrivacyContents.module.css'

interface PrivacyContentsProps {
  sections: PolicySection[]
  activeId: string
  onNavigate: (id: string) => void
}

const number = (index: number) => String(index + 1).padStart(2, '0')

function ContentsList({
  sections,
  activeId,
  onSelect,
}: {
  sections: PolicySection[]
  activeId: string | null
  onSelect: (event: MouseEvent<HTMLAnchorElement>, id: string) => void
}) {
  return (
    <ol className={styles.list}>
      {sections.map((section, index) => (
        <li key={section.id}>
          <a
            className={styles.link}
            href={`#${section.id}`}
            aria-current={section.id === activeId ? 'location' : undefined}
            onClick={(event) => onSelect(event, section.id)}
          >
            <span className={styles.index} aria-hidden="true">
              {number(index)}
            </span>
            <span className={styles.label}>{section.short}</span>
          </a>
        </li>
      ))}
    </ol>
  )
}

export function PrivacyContents({ sections, activeId, onNavigate }: PrivacyContentsProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null)

  const select = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault()
    event.stopPropagation()
    if (detailsRef.current) detailsRef.current.open = false
    onNavigate(id)
  }

  return (
    <>
      <nav className={styles.rail} aria-label="Privacy policy contents">
        <p className={styles.heading}>Contents</p>
        <div className={styles.track}>
          <span className={styles.progress} aria-hidden="true" />
          <ContentsList sections={sections} activeId={activeId} onSelect={select} />
        </div>
      </nav>

      <nav className={styles.compact} aria-label="Privacy policy contents">
        <details ref={detailsRef} className={styles.details}>
          <summary className={styles.summary} data-cursor="">
            <span>Contents</span>
            <span className={styles.count}>{sections.length} sections</span>
            <span className={styles.chevron} aria-hidden="true" />
          </summary>
          <ContentsList sections={sections} activeId={null} onSelect={select} />
        </details>
      </nav>
    </>
  )
}
