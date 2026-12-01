import { gsap } from 'gsap'
import { useEffect, useId, useImperativeHandle, useRef, type Ref } from 'react'
import styles from './ProgressLogo.module.css'
import {
  REEM_LOGO_OUTLINE,
  REEM_LOGO_SHAPE,
  REEM_LOGO_SIZE,
  REEM_LOGO_SRC,
  REEM_LOGO_VIEWBOX,
} from '../../BrandLogo/reemLogo'

/** Imperative API used by the preloader to drive the fill every frame without re-rendering. */
export interface ProgressLogoHandle {
  /** Fills the logo from the bottom up. `progress` runs from 0 (outline only) to 1 (full logo). */
  setProgress: (progress: number) => void
}

interface ProgressLogoProps {
  ref?: Ref<ProgressLogoHandle>
  /** Accessible name of the progress bar. */
  label: string
}

const VIEWBOX = REEM_LOGO_VIEWBOX
const VIEWBOX_BOTTOM = VIEWBOX.y + VIEWBOX.height
const SHAPE_HEIGHT = REEM_LOGO_SHAPE.bottom - REEM_LOGO_SHAPE.top

/**
 * The original REEM logo used as a progress indicator.
 *
 * Two layers share one SVG coordinate system:
 * - the logo's traced outline, clipped to the part that is not filled yet;
 * - the original full-colour logo image, clipped to the filled part.
 *
 * The boundary between the two clip rectangles rises from the bottom of the
 * logo shape (0%) to its top (100%), so 50% fills exactly half of the visible
 * letters. The image fades in once it has decoded, so it never pops in.
 */
export function ProgressLogo({ ref, label }: ProgressLogoProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const fillRectRef = useRef<SVGRectElement>(null)
  const outlineRectRef = useRef<SVGRectElement>(null)
  const imageRef = useRef<SVGImageElement>(null)
  const lastPercentRef = useRef(-1)

  // Unique, URL-safe ids for the clip paths (useId may contain characters invalid in url(#…)).
  const idBase = useId().replace(/[^\w-]/g, '')
  const fillClipId = `${idBase}-fill`
  const outlineClipId = `${idBase}-outline`

  useImperativeHandle(
    ref,
    () => ({
      setProgress(progress) {
        const clamped = Math.min(Math.max(progress, 0), 1)
        // Snap to the full crop at 100% so the soft top edge of the letters is included.
        const boundary = clamped >= 1 ? VIEWBOX.y : REEM_LOGO_SHAPE.bottom - clamped * SHAPE_HEIGHT

        fillRectRef.current?.setAttribute('y', String(boundary))
        fillRectRef.current?.setAttribute('height', String(VIEWBOX_BOTTOM - boundary))
        outlineRectRef.current?.setAttribute('height', String(boundary - VIEWBOX.y))

        const percent = Math.round(clamped * 100)
        if (percent !== lastPercentRef.current) {
          lastPercentRef.current = percent
          rootRef.current?.setAttribute('aria-valuenow', String(percent))
        }
      },
    }),
    [],
  )

  // Reveal the colour layer only once the image is decoded.
  useEffect(() => {
    const image = imageRef.current
    if (!image) {
      return
    }

    let isActive = true
    const reveal = () => {
      if (isActive) {
        gsap.to(image, { opacity: 1, duration: 0.3, ease: 'power1.out' })
      }
    }

    const decoder = new Image()
    decoder.src = REEM_LOGO_SRC
    decoder.decode().then(reveal, reveal)

    return () => {
      isActive = false
      gsap.killTweensOf(image)
    }
  }, [])

  return (
    <div
      ref={rootRef}
      className={styles.root}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    >
      <svg
        className={styles.svg}
        viewBox={`${VIEWBOX.x} ${VIEWBOX.y} ${VIEWBOX.width} ${VIEWBOX.height}`}
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <clipPath id={outlineClipId}>
            <rect
              ref={outlineRectRef}
              x={VIEWBOX.x}
              y={VIEWBOX.y}
              width={VIEWBOX.width}
              height={REEM_LOGO_SHAPE.bottom - VIEWBOX.y}
            />
          </clipPath>
          <clipPath id={fillClipId}>
            <rect
              ref={fillRectRef}
              x={VIEWBOX.x}
              y={REEM_LOGO_SHAPE.bottom}
              width={VIEWBOX.width}
              height={VIEWBOX_BOTTOM - REEM_LOGO_SHAPE.bottom}
            />
          </clipPath>
        </defs>

        <path className={styles.outline} d={REEM_LOGO_OUTLINE} clipPath={`url(#${outlineClipId})`} />
        <image
          ref={imageRef}
          className={styles.image}
          href={REEM_LOGO_SRC}
          width={REEM_LOGO_SIZE.width}
          height={REEM_LOGO_SIZE.height}
          clipPath={`url(#${fillClipId})`}
        />
      </svg>
    </div>
  )
}
