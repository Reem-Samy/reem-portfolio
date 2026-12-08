import type { ReactNode } from 'react'
import styles from './PagePlaceholder.module.css'

interface PagePlaceholderProps {
  title: string
  children?: ReactNode
}

export function PagePlaceholder({ title, children }: PagePlaceholderProps) {
  return (
    <div className={styles.page}>
      <title>{`${title} — Reem Samy`}</title>
      <main className={styles.main}>
        <h1 className={styles.title}>{title}</h1>
        {children ?? <p className={styles.note}>This page is being designed.</p>}
      </main>
    </div>
  )
}
