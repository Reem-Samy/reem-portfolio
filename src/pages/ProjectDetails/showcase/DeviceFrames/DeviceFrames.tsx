import type { CSSProperties, ReactNode } from 'react'
import styles from './DeviceFrames.module.css'

interface BrowserFrameProps {
  children: ReactNode
  address?: string
  className?: string
  style?: CSSProperties
}

export function BrowserFrame({ children, address, className, style }: BrowserFrameProps) {
  return (
    <div className={[styles.browser, className].filter(Boolean).join(' ')} style={style}>
      <div className={styles.chrome} aria-hidden="true">
        <span className={styles.dots}>
          <span />
          <span />
          <span />
        </span>
        {address && <span className={styles.address}>{address}</span>}
      </div>
      <div className={styles.viewport}>{children}</div>
    </div>
  )
}

interface PhoneFrameProps {
  children: ReactNode
  className?: string
  style?: CSSProperties
}

export function PhoneFrame({ children, className, style }: PhoneFrameProps) {
  return (
    <div className={[styles.phone, className].filter(Boolean).join(' ')} style={style}>
      <span className={styles.island} aria-hidden="true" />
      <div className={styles.phoneScreen}>{children}</div>
    </div>
  )
}

interface DisplayFrameProps {
  children: ReactNode
  className?: string
}

export function DisplayFrame({ children, className }: DisplayFrameProps) {
  return (
    <div className={[styles.display, className].filter(Boolean).join(' ')}>
      <div className={styles.viewport}>{children}</div>
    </div>
  )
}
