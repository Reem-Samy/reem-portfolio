import type { ReactNode } from 'react'
import styles from './Laptop.module.css'

interface LaptopProps {
  children: ReactNode
}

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
          <span className={styles.speaker} data-side="left" />
          <span className={styles.keyboard} />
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
