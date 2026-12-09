import styles from './PrivacyModeSwitch.module.css'

export type ReadingMode = 'full' | 'plain'

const MODES: { value: ReadingMode; label: string }[] = [
  { value: 'full', label: 'Full policy' },
  { value: 'plain', label: 'Plain words' },
]

interface PrivacyModeSwitchProps {
  mode: ReadingMode
  onChange: (mode: ReadingMode) => void
}

export function PrivacyModeSwitch({ mode, onChange }: PrivacyModeSwitchProps) {
  return (
    <div className={styles.bar}>
      <div className={styles.switch} role="group" aria-label="Reading mode" data-mode={mode}>
        <span className={styles.thumb} aria-hidden="true" />
        {MODES.map((option) => (
          <button
            key={option.value}
            type="button"
            className={styles.option}
            aria-pressed={mode === option.value}
            onClick={() => onChange(option.value)}
            data-cursor=""
          >
            {option.label}
          </button>
        ))}
      </div>
      <p className={styles.hint} aria-live="polite">
        {mode === 'plain' ? 'Showing a one-line summary of every section.' : 'Showing the complete policy.'}
      </p>
    </div>
  )
}
