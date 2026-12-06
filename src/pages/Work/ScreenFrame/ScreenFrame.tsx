import { useCallback, type SyntheticEvent } from 'react'
import styles from './ScreenFrame.module.css'

interface ScreenFrameProps {
  src: string
  /** Panel shape: a wide screen (16:10) or a tall one (10:16). */
  shape?: 'landscape' | 'portrait'
  /** Load eagerly (above the fold) or lazily (further down). */
  loading?: 'eager' | 'lazy'
  className?: string
}

/**
 * A project image shown as a screen in a dark panel (reference:
 * weflash.studio project media): the panel carries a faint orange light,
 * and the image sits centred in it as a window with a soft glow beneath.
 *
 * The window takes the image's own proportions (read when it loads) and
 * fits inside 84% of the panel, so wide and square images both show whole,
 * never cropped. The image is decorative: the link around it names the
 * project. Parts are marked for the page animations: `data-screen="panel"`,
 * `"window"` and `"image"`.
 */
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
