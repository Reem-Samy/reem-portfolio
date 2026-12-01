import type { ReactNode } from 'react'
import styles from './PagePlaceholder.module.css'

interface PagePlaceholderProps {
  title: string
  children?: ReactNode
}

/**
 * Temporary shell for routes whose designs haven't been delivered yet
 * (All Projects, About, Services, Contact, Project Details). It keeps
 * navigation working end to end (the fixed site header comes from the root
 * layout); each page replaces it with its Figma design.
 */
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
