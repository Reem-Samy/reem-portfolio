import { useId, useImperativeHandle, useRef, type Ref } from 'react'
import styles from './ProgressLogo.module.css'
import {
  REEM_LOGO_COLORS,
  REEM_LOGO_ORANGE_PATH,
  REEM_LOGO_PATH,
  REEM_LOGO_SHAPE,
  REEM_LOGO_VIEWBOX,
} from '../../BrandLogo/reemLogo'

export interface ProgressLogoHandle {
  setProgress: (progress: number) => void
}

interface ProgressLogoProps {
  ref?: Ref<ProgressLogoHandle>
  label: string
}

const VIEWBOX = REEM_LOGO_VIEWBOX
const VIEWBOX_BOTTOM = VIEWBOX.y + VIEWBOX.height
const SHAPE_HEIGHT = REEM_LOGO_SHAPE.bottom - REEM_LOGO_SHAPE.top

export function ProgressLogo({ ref, label }: ProgressLogoProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const fillRectRef = useRef<SVGRectElement>(null)
  const outlineRectRef = useRef<SVGRectElement>(null)
  const lastPercentRef = useRef(-1)

  const idBase = useId().replace(/[^\w-]/g, '')
  const fillClipId = `${idBase}-fill`
  const outlineClipId = `${idBase}-outline`

  useImperativeHandle(
    ref,
    () => ({
      setProgress(progress) {
        const clamped = Math.min(Math.max(progress, 0), 1)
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

        <path className={styles.outline} d={REEM_LOGO_PATH} clipPath={`url(#${outlineClipId})`} />
        <g clipPath={`url(#${fillClipId})`}>
          <path d={REEM_LOGO_PATH} fill={REEM_LOGO_COLORS.white} fillRule="evenodd" />
          <path d={REEM_LOGO_ORANGE_PATH} fill={REEM_LOGO_COLORS.orange} fillRule="evenodd" />
        </g>
      </svg>
    </div>
  )
}
