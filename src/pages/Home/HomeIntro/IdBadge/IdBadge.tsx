import { lazy, Suspense, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import type { LanyardConfig, LanyardHandle } from '../../../../components/Lanyard/Lanyard'
import { badgeScale } from '../introLayout'
import {
  HANG_POINT,
  HOLDER,
  HOLDER_SLOT,
  RENDER_PX_PER_FIGMA_PX,
  RING_TOP_Y,
  STRAP_WIDTH,
  paintBadgeArtwork,
  type BadgeArtwork,
} from './badgeArtwork'
import styles from './IdBadge.module.css'

// Three.js is loaded in its own chunk, in parallel with the preloader.
const Lanyard = lazy(() =>
  import('../../../../components/Lanyard/Lanyard').then((module) => ({ default: module.Lanyard })),
)

export interface IdBadgeHandle {
  /** Scroll progress of the intro sequence (0 = intro, 1 = final layout). */
  setProgress: (progress: number) => void
}

interface IdBadgeProps {
  ref?: Ref<IdBadgeHandle>
  /** True once the preloader starts revealing the page. */
  active: boolean
}

/** World units per render pixel: the holder is 1.6 units wide, like the React Bits card. */
const K = 1.6 / HOLDER.width
const HOLDER_CENTER = { x: HOLDER.x + HOLDER.width / 2, y: HOLDER.y + HOLDER.height / 2 }
const FACE_HEIGHT = 1411 - RING_TOP_Y

/** The badge geometry, converted from the render into world units. */
const LANYARD_CONFIG: LanyardConfig = {
  holder: {
    // Slightly inset so the glass edge sits under the render's lit rim.
    width: HOLDER.width * K * 0.985,
    height: HOLDER.height * K * 0.99,
    radius: HOLDER.radius * K,
    depth: 0.06,
    slot: {
      width: HOLDER_SLOT.width * K,
      height: HOLDER_SLOT.height * K,
      y: (HOLDER_CENTER.y - HOLDER_SLOT.centerY) * K,
    },
  },
  face: {
    width: 1114 * K,
    height: FACE_HEIGHT * K,
    offsetX: (1114 / 2 - HOLDER_CENTER.x) * K,
    offsetY: (HOLDER_CENTER.y - (RING_TOP_Y + FACE_HEIGHT / 2)) * K,
  },
  hangY: (HOLDER_CENTER.y - HANG_POINT.y) * K,
  strapWidth: STRAP_WIDTH * K,
  worldPerDesignPx: RENDER_PX_PER_FIGMA_PX * K,
  hangDesignY: HANG_POINT.y / RENDER_PX_PER_FIGMA_PX,
  anchorAboveDesignPx: 60,
  scaleFor: badgeScale,
}

const supportsWebGL = () => {
  try {
    const canvas = document.createElement('canvas')
    return !!canvas.getContext('webgl2')
  } catch {
    return false
  }
}

/** Scales the fallback still image like the 3D badge (its container is the intro section). */
const placeStill = (still: HTMLElement | null, progress: number) => {
  const section = still?.parentElement
  if (!still || !section) return
  still.style.setProperty(
    '--badge-scale',
    String(badgeScale(section.clientWidth, section.clientHeight, progress)),
  )
}

/**
 * Reem's interactive ID badge: the React Bits lanyard with the badge artwork.
 * Without WebGL it falls back to the same artwork as a still image that
 * follows the same scroll scaling.
 */
export function IdBadge({ ref, active }: IdBadgeProps) {
  const [artwork, setArtwork] = useState<BadgeArtwork | null>(null)
  const [hasWebGL, setHasWebGL] = useState(supportsWebGL)
  const lanyardRef = useRef<LanyardHandle>(null)
  const stillRef = useRef<HTMLDivElement>(null)
  const stillCanvasRef = useRef<HTMLCanvasElement>(null)
  const progressRef = useRef(0)

  useEffect(() => {
    let isMounted = true
    paintBadgeArtwork()
      .then((result) => {
        if (isMounted) setArtwork(result)
      })
      .catch(() => {
        // Artwork failed to load: the section still works without the badge.
      })
    return () => {
      isMounted = false
    }
  }, [])

  // Development only (stripped from production builds): lets automated layout
  // tests read where the badge — holder plus orbit ribbons — currently is.
  useEffect(() => {
    if (!import.meta.env.DEV) return
    const target = window as Window & { __introBadgeRect?: () => DOMRect | null }
    target.__introBadgeRect = () => {
      const stage = document.querySelector('[data-intro="stage"]')
      if (!stage) return null
      const box = stage.getBoundingClientRect()
      const scale = badgeScale(stage.clientWidth, stage.clientHeight, progressRef.current)
      const halfWidth = 460 * scale
      return new DOMRect(
        box.left + box.width / 2 - halfWidth,
        box.top + 195 * scale,
        halfWidth * 2,
        (1120 - 195) * scale,
      )
    }
    return () => {
      delete target.__introBadgeRect
    }
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      setProgress(progress) {
        progressRef.current = progress
        lanyardRef.current?.setProgress(progress)
        placeStill(stillRef.current, progress)
      },
    }),
    [],
  )

  // Fallback: copy the still artwork into the visible canvas and keep it scaled.
  useEffect(() => {
    const still = stillRef.current
    const canvas = stillCanvasRef.current
    if (hasWebGL || !artwork || !still || !canvas) return
    canvas.width = artwork.still.width
    canvas.height = artwork.still.height
    canvas.getContext('2d')?.drawImage(artwork.still, 0, 0)
    const place = () => placeStill(still, progressRef.current)
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [artwork, hasWebGL])

  if (!artwork) {
    return null
  }

  if (!hasWebGL) {
    return (
      <div ref={stillRef} className={styles.still}>
        <canvas ref={stillCanvasRef} className={styles.stillCanvas} aria-hidden="true" />
      </div>
    )
  }

  return (
    <Suspense fallback={null}>
      <Lanyard
        ref={(handle) => {
          lanyardRef.current = handle
          // The 3D chunk loads after the scroll timeline starts: hand it the latest progress.
          handle?.setProgress(progressRef.current)
        }}
        className={styles.lanyard}
        artwork={artwork}
        config={LANYARD_CONFIG}
        active={active}
        onUnavailable={() => setHasWebGL(false)}
      />
    </Suspense>
  )
}
