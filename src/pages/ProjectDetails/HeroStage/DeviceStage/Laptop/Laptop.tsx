import type { CSSProperties, ReactNode } from 'react'
import styles from './Laptop.module.css'

interface LaptopProps {
  children: ReactNode
}

const KEY_ROWS: number[][] = [
  [1.45, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75],
  [2.3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.3],
  [1, 1, 1, 1.25, 5.05, 1.25, 1, 1, 1, 1],
]

export function Laptop({ children }: LaptopProps) {
  return (
    <div className={styles.laptop}>
      <div className={styles.lid} data-part="lid">
        <div className={styles.front}>
          <span className={styles.camera} aria-hidden="true" />
          {children}
        </div>
        <span className={styles.back} aria-hidden="true" />
      </div>
      <div className={styles.base} aria-hidden="true">
        <span className={styles.shadow} />
        <div className={styles.deck}>
          <span className={styles.hinge} />
          <span className={styles.speaker} data-side="left" />
          <span className={styles.keyboard}>
            {KEY_ROWS.map((row, rowIndex) => (
              <span key={rowIndex} className={styles.row} data-row={rowIndex === 0 ? 'function' : undefined}>
                {row.map((grow, keyIndex) => (
                  <span key={keyIndex} className={styles.key} style={{ '--grow': grow } as CSSProperties} />
                ))}
              </span>
            ))}
          </span>
          <span className={styles.speaker} data-side="right" />
          <span className={styles.trackpad} />
        </div>
        <span className={styles.lip} />
        <span className={styles.side} data-side="left" />
        <span className={styles.side} data-side="right" />
      </div>
    </div>
  )
}
