import type { ReactNode } from 'react'
import styles from './SectionLabel.module.css'

interface SectionLabelProps {
  children: ReactNode
  className?: string
}

export function SectionLabel({ children, className }: SectionLabelProps) {
  return (
    <p className={[styles.label, className].filter(Boolean).join(' ')}>
      <span className={styles.bar} aria-hidden="true" />
      {children}
    </p>
  )
}
