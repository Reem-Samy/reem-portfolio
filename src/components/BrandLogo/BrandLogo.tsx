import styles from './BrandLogo.module.css'
import { REEM_LOGO_COLORS, REEM_LOGO_ORANGE_PATH, REEM_LOGO_PATH, REEM_LOGO_VIEWBOX } from './reemLogo'

interface BrandLogoProps {
  className?: string
  label?: string
  decorative?: boolean
}

const VIEWBOX = REEM_LOGO_VIEWBOX

export function BrandLogo({ className, label = 'Reem', decorative = false }: BrandLogoProps) {
  return (
    <svg
      className={[styles.logo, className].filter(Boolean).join(' ')}
      viewBox={`${VIEWBOX.x} ${VIEWBOX.y} ${VIEWBOX.width} ${VIEWBOX.height}`}
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label })}
      focusable="false"
    >
      <path d={REEM_LOGO_PATH} fill={REEM_LOGO_COLORS.white} fillRule="evenodd" />
      <path d={REEM_LOGO_ORANGE_PATH} fill={REEM_LOGO_COLORS.orange} fillRule="evenodd" />
    </svg>
  )
}
