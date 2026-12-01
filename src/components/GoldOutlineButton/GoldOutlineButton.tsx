import type { ReactNode } from 'react'
import { Link } from 'react-router'
import arrowUpRightUrl from '../../assets/images/work/arrow-up-right-light.svg'
import styles from './GoldOutlineButton.module.css'

interface GoldOutlineButtonProps {
  to: string
  children: ReactNode
  className?: string
}

/**
 * The design system's gold outline button (for example "MORE ABOUT ME"):
 * 1.5px #FADE85 border with a soft gold glow, light label and an up-right
 * arrow. Lengths are in `em` of the 20px label, so it scales with its font.
 */
export function GoldOutlineButton({ to, children, className }: GoldOutlineButtonProps) {
  return (
    <Link to={to} className={[styles.button, className].filter(Boolean).join(' ')}>
      <span>{children}</span>
      <img className={styles.icon} src={arrowUpRightUrl} alt="" width={24} height={24} />
    </Link>
  )
}
