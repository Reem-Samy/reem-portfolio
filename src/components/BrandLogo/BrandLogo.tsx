import styles from './BrandLogo.module.css'
import { REEM_LOGO_COLORS, REEM_LOGO_ORANGE_PATH, REEM_LOGO_PATH, REEM_LOGO_VIEWBOX } from './reemLogo'

interface BrandLogoProps {
  className?: string
  /** Accessible name; the logo reads as Reem's name. */
  label?: string
  /** Hide the logo from assistive technology when it sits next to the same name in text. */
  decorative?: boolean
}

const VIEWBOX = REEM_LOGO_VIEWBOX

/**
 * The REEM logo in its original colours: the white letterforms with the
 * orange detail drawn on top. It is pure vector, so it stays sharp from the
 * navigation to the oversized footer wordmark. Size it with `width` on
 * `className`; the height follows the logo's proportions. Never recolour it.
 */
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
