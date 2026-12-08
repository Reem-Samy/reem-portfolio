import { BRAND_PATHS, BRAND_TILES, type BrandKey } from './brandLogos'

interface BrandLogoProps {
  brand: BrandKey
  className?: string
}

export function BrandLogo({ brand, className }: BrandLogoProps) {
  if (brand in BRAND_TILES) {
    const tile = BRAND_TILES[brand as keyof typeof BRAND_TILES]
    return (
      <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <rect width="24" height="24" rx="5" fill={tile.background} />
        <text
          x={brand === 'javascript' ? 21 : 12}
          y={brand === 'javascript' ? 20.5 : 15.6}
          textAnchor={brand === 'javascript' ? 'end' : 'middle'}
          fontFamily="var(--font-display), sans-serif"
          fontWeight="700"
          fontSize={tile.text.length > 2 ? 8 : 10.5}
          letterSpacing="-0.02em"
          fill={tile.colour}
        >
          {tile.text}
        </text>
      </svg>
    )
  }
  const icon = BRAND_PATHS[brand as keyof typeof BRAND_PATHS]
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={icon.path} fill={icon.hex} />
    </svg>
  )
}
