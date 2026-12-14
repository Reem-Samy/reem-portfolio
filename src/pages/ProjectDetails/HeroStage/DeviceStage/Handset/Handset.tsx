import type { CSSProperties, ReactNode } from 'react'
import styles from './Handset.module.css'

interface HandsetProps {
  landscape: boolean
  children: ReactNode
}

const SLICES = [1, 2, 3, 4, 5, 6]

export function Handset({ landscape, children }: HandsetProps) {
  return (
    <div className={styles.handset} data-orientation={landscape ? 'landscape' : 'portrait'}>
      {SLICES.map((slice) => (
        <span
          key={slice}
          className={styles.slice}
          style={{ '--slice': slice } as CSSProperties}
          data-back={slice === SLICES.length || undefined}
          aria-hidden="true"
        />
      ))}
      <span className={styles.button} data-button="action" aria-hidden="true" />
      <span className={styles.button} data-button="volume-up" aria-hidden="true" />
      <span className={styles.button} data-button="volume-down" aria-hidden="true" />
      <span className={styles.button} data-button="power" aria-hidden="true" />
      <div className={styles.body}>
        {children}
        <span className={styles.island} aria-hidden="true">
          <span className={styles.lens} />
        </span>
      </div>
    </div>
  )
}
