import type { CSSProperties } from 'react'
import styles from './StageSteps.module.css'

interface StageStepsProps {
  labels: string[]
  active: number
  label: string
  onSelect: (index: number) => void
}

export function StageSteps({ labels, active, label, onSelect }: StageStepsProps) {
  return (
    <div className={styles.steps} data-hero="fade">
      <ol className={styles.list} aria-label={label} style={{ '--count': labels.length } as CSSProperties}>
        {labels.map((name, index) => (
          <li key={name}>
            <button
              type="button"
              className={styles.step}
              aria-current={index === active ? 'step' : undefined}
              data-past={index < active || undefined}
              onClick={() => onSelect(index)}
            >
              <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
              <span className={styles.name}>{name}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="visually-hidden" aria-live="polite">
        Screen {active + 1} of {labels.length}: {labels[active]}
      </p>
    </div>
  )
}
