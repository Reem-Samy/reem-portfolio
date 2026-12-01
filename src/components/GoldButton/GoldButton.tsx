import type { ReactNode } from 'react'
import { Link } from 'react-router'
import arrowUpRightUrl from '../../assets/images/home/arrow-up-right.svg'
import styles from './GoldButton.module.css'

interface GoldButtonProps {
  /** Route the button links to. */
  to: string
  children: ReactNode
  className?: string
}

/**
 * The design system's gold call-to-action (for example "LET'S TALK"): gold
 * gradient with a grain texture, white hairline border, warm glow, and an
 * up-right arrow. Sizes are in `em`, so the whole button scales with its
 * font size (20px in the design).
 */
export function GoldButton({ to, children, className }: GoldButtonProps) {
  return (
    <Link to={to} className={[styles.button, className].filter(Boolean).join(' ')}>
      <span className={styles.label}>{children}</span>
      <img className={styles.icon} src={arrowUpRightUrl} alt="" width={24} height={24} />
    </Link>
  )
}
