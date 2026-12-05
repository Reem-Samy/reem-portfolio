import type { ReactNode } from 'react'
import styles from './SectionLabel.module.css'

interface SectionLabelProps {
  children: ReactNode
  className?: string
}

/**
 * Section label (for example "ABOUT ME"): a small brand-orange square
 * followed by the mono eyebrow text (reference: decocode.cz labels).
 */
export function SectionLabel({ children, className }: SectionLabelProps) {
  return (
    <p className={[styles.label, className].filter(Boolean).join(' ')}>
      <span className={styles.bar} aria-hidden="true" />
      {children}
    </p>
  )
}
