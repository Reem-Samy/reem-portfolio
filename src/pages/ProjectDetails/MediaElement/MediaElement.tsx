import type { SyntheticEvent } from 'react'
import { useReducedMotion } from '../../../hooks/useReducedMotion'
import type { ProjectMedia } from '../../../services/projectDetails'

interface MediaElementProps {
  media: ProjectMedia
  className?: string
  eager?: boolean
  controls?: boolean
  onRatio?: (ratio: number) => void
  sizes?: string
}

export function MediaElement({
  media,
  className,
  eager = false,
  controls = false,
  onRatio,
  sizes = '(max-width: 768px) 100vw, 70vw',
}: MediaElementProps) {
  const reduceMotion = useReducedMotion()

  if (media.kind === 'video') {
    const handleMetadata = (event: SyntheticEvent<HTMLVideoElement>) => {
      const { videoWidth, videoHeight } = event.currentTarget
      if (videoWidth && videoHeight) onRatio?.(videoWidth / videoHeight)
    }
    return (
      <video
        className={className}
        src={media.src}
        aria-label={media.alt}
        muted
        loop
        playsInline
        autoPlay={!reduceMotion && !controls}
        controls={controls || reduceMotion}
        preload="metadata"
        onLoadedMetadata={handleMetadata}
      />
    )
  }

  const handleLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = event.currentTarget
    if (naturalWidth && naturalHeight) onRatio?.(naturalWidth / naturalHeight)
  }
  return (
    <img
      className={className}
      src={media.src}
      srcSet={media.srcSet}
      sizes={media.srcSet ? sizes : undefined}
      alt={media.alt}
      width={media.width ?? undefined}
      height={media.height ?? undefined}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      onLoad={handleLoad}
    />
  )
}
