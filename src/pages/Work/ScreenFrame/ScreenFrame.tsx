import { useCallback, type SyntheticEvent } from 'react'
import styles from './ScreenFrame.module.css'

interface ScreenFrameProps {
  src: string
  shape?: 'landscape' | 'portrait'
  loading?: 'eager' | 'lazy'
  className?: string
}

export function ScreenFrame({ src, shape = 'landscape', loading = 'lazy', className }: ScreenFrameProps) {
  const handleLoad = useCallback((event: SyntheticEvent<HTMLImageElement>) => {
    const image = event.currentTarget
    if (!image.naturalWidth || !image.naturalHeight) return
    image.parentElement?.style.setProperty('--ratio', String(image.naturalWidth / image.naturalHeight))
  }, [])

  return (
    <span className={[styles.panel, className].filter(Boolean).join(' ')} data-shape={shape} data-screen="panel">
      <span className={styles.window} data-screen="window">
        <img
          className={styles.image}
          src={src}
          alt=""
          loading={loading}
          decoding="async"
          draggable={false}
          onLoad={handleLoad}
          data-screen="image"
        />
      </span>
    </span>
  )
}
