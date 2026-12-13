import type { CSSProperties } from 'react'
import type { ShowcaseImage } from '../../../../data/showcase/types'

interface ShowcaseImgProps {
  image: ShowcaseImage
  className?: string
  sizes?: string
  eager?: boolean
  decorative?: boolean
  style?: CSSProperties
  dataAttr?: string
}

export function ShowcaseImg({
  image,
  className,
  sizes = '(max-width: 768px) 100vw, 60vw',
  eager = false,
  decorative = false,
  style,
  dataAttr,
}: ShowcaseImgProps) {
  return (
    <img
      className={className}
      src={image.src}
      srcSet={image.srcSet}
      sizes={image.srcSet ? sizes : undefined}
      width={image.width}
      height={image.height}
      alt={decorative ? '' : image.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      style={style}
      data-media={dataAttr}
    />
  )
}
