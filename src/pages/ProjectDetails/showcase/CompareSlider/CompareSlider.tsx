import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import type { SectionHeading, ShowcaseImage } from '../../../../data/showcase/types'
import { ShowcaseImg } from '../ShowcaseImg/ShowcaseImg'
import { ShowcaseSection } from '../ShowcaseSection/ShowcaseSection'
import styles from './CompareSlider.module.css'

interface CompareSliderProps {
  id: string
  heading: SectionHeading
  before: ShowcaseImage
  after: ShowcaseImage
  labels: [string, string]
}

export function CompareSlider({ id, heading, before, after, labels }: CompareSliderProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [split, setSplit] = useState(50)
  const dragging = useRef(false)

  const moveTo = (clientX: number) => {
    const frame = frameRef.current
    if (!frame) return
    const bounds = frame.getBoundingClientRect()
    setSplit(Math.min(100, Math.max(0, ((clientX - bounds.left) / bounds.width) * 100)))
  }

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    dragging.current = true
    event.currentTarget.setPointerCapture(event.pointerId)
    moveTo(event.clientX)
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) moveTo(event.clientX)
  }

  const stopDragging = () => {
    dragging.current = false
  }

  return (
    <ShowcaseSection id={id} heading={heading}>
      <div
        ref={frameRef}
        className={styles.frame}
        style={{ '--split': `${split}%`, aspectRatio: `${after.width} / ${after.height}` } as CSSProperties}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
        data-cursor="Drag"
        data-reveal="fade"
      >
        <ShowcaseImg image={after} className={styles.image} sizes="(max-width: 1023px) 92vw, 80vw" />
        <div className={styles.before}>
          <ShowcaseImg image={before} className={styles.image} sizes="(max-width: 1023px) 92vw, 80vw" />
        </div>
        <span className={styles.tag} data-side="before" aria-hidden="true">
          {labels[0]}
        </span>
        <span className={styles.tag} data-side="after" aria-hidden="true">
          {labels[1]}
        </span>
        <span className={styles.handle} aria-hidden="true">
          <span className={styles.knob}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M9 6l-5 6 5 6M15 6l5 6-5 6" />
            </svg>
          </span>
        </span>
        <input
          className={styles.range}
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(split)}
          onChange={(event) => setSplit(Number(event.target.value))}
          aria-label={`Compare ${labels[0]} and ${labels[1]}`}
          aria-valuetext={`${Math.round(split)}% ${labels[0]}`}
        />
      </div>
    </ShowcaseSection>
  )
}
