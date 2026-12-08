import { ASTERISK_HUB, ASTERISK_SPOKES } from './asteriskPaths'

interface BrandAsteriskProps {
  className?: string
}

export function BrandAsterisk({ className }: BrandAsteriskProps) {
  return (
    <svg className={className} viewBox="-38 -38 76 76" aria-hidden="true" focusable="false">
      <path d={ASTERISK_SPOKES} fill="currentColor" />
      <path d={ASTERISK_HUB} fill="currentColor" />
    </svg>
  )
}
