import type { ReactNode } from 'react'
import styles from './SectionLabel.module.css'

interface SectionLabelProps {
  children: ReactNode
  className?: string
}

/**
 * The design system's section label (for example "ABOUT ME"): a small
 * glowing gold bar followed by the tracked gold eyebrow text.
 */
export function SectionLabel({ children, className }: SectionLabelProps) {
  return (
    <p className={[styles.label, className].filter(Boolean).join(' ')}>
      <span className={styles.bar} aria-hidden="true" />
      {children}
    </p>
  )
}
