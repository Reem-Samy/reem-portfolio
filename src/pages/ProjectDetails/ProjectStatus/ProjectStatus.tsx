import { Button } from '../../../components/Button/Button'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { ROUTES } from '../../../config/navigation'
import styles from './ProjectStatus.module.css'

interface ProjectStatusProps {
  state: 'loading' | 'error'
  title: string | null
  onRetry?: () => void
}

export function ProjectStatus({ state, title, onRetry }: ProjectStatusProps) {
  const heading = title ?? 'Project'

  return (
    <main className={styles.page} data-state={state} aria-busy={state === 'loading'}>
      <title>{`${heading} — Reem Samy`}</title>
      <div className={`container ${styles.inner}`}>
        <SectionLabel>{state === 'loading' ? 'Loading project' : 'Project'}</SectionLabel>
        <h1 className={styles.title}>{heading}</h1>
        {state === 'loading' ? (
          <div className={styles.loading} role="status">
            <span className={styles.track} aria-hidden="true">
              <span className={styles.fill} />
            </span>
            <span className="visually-hidden">Loading the project…</span>
          </div>
        ) : (
          <div className={styles.error} role="alert">
            <p className={styles.note}>This project couldn’t be loaded right now. Please try again in a moment.</p>
            <div className={styles.actions}>
              <Button icon="none" onClick={onRetry}>
                Try again
              </Button>
              <Button to={ROUTES.projects} variant="outline">
                All projects
              </Button>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
