import type { ReactNode } from 'react'
import { Link } from 'react-router'
import arrowUpRightUrl from '../../assets/images/work/arrow-up-right-light.svg'
import styles from './VioletButton.module.css'

interface VioletButtonProps {
  to: string
  children: ReactNode
  className?: string
}

/**
 * The design system's violet outline button (for example "VIEW ALL
 * PROJECTS"): white hairline border, violet glow, light label and an
 * up-right arrow. Lengths are in `em` of the 20px label.
 */
export function VioletButton({ to, children, className }: VioletButtonProps) {
  return (
    <Link to={to} className={[styles.button, className].filter(Boolean).join(' ')}>
      <span>{children}</span>
      <img className={styles.icon} src={arrowUpRightUrl} alt="" width={24} height={24} />
    </Link>
  )
}
