import { ASTERISK_HUB, ASTERISK_SPOKES } from './asteriskPaths'

interface BrandAsteriskProps {
  className?: string
}

/**
 * Reem's asterisk on its own (the mark of the Home "About me" discs),
 * filled with the current text colour and cropped to the spokes, so it can
 * be sized and rotated freely. Decorative: hidden from assistive technology.
 */
export function BrandAsterisk({ className }: BrandAsteriskProps) {
  return (
    <svg className={className} viewBox="-38 -38 76 76" aria-hidden="true" focusable="false">
      {/* Two paths, as on the discs: the hub covers where the spokes cross. */}
      <path d={ASTERISK_SPOKES} fill="currentColor" />
      <path d={ASTERISK_HUB} fill="currentColor" />
    </svg>
  )
}
