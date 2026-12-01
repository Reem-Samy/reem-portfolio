import styles from './BrandLogo.module.css'
import { REEM_LOGO_SIZE, REEM_LOGO_SRC, REEM_LOGO_VIEWBOX } from './reemLogo'

interface BrandLogoProps {
  className?: string
  /** Accessible name; the logo reads as Reem's name. */
  label?: string
}

const VIEWBOX = REEM_LOGO_VIEWBOX

/**
 * The original REEM logo, cropped to the visible letters (the source image
 * has transparent margins) so its box matches the design exactly. Size it
 * with `width` on `className`; the height follows the logo's proportions.
 */
export function BrandLogo({ className, label = 'Reem' }: BrandLogoProps) {
  return (
    <svg
      className={[styles.logo, className].filter(Boolean).join(' ')}
      viewBox={`${VIEWBOX.x} ${VIEWBOX.y} ${VIEWBOX.width} ${VIEWBOX.height}`}
      role="img"
      aria-label={label}
    >
      <image href={REEM_LOGO_SRC} width={REEM_LOGO_SIZE.width} height={REEM_LOGO_SIZE.height} />
    </svg>
  )
}
