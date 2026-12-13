import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useCallback, useId, useRef, useState, type CSSProperties } from 'react'
import type { Note, Wireframe } from '../../../../data/caseStudies/types'
import type { ShowcaseImage } from '../../../../data/showcase/types'
import { padIndex } from '../../../ProjectDetails/projectFormat'
import { PIN_QUERY, trackTrigger, useMediaQuery, useMotion } from '../../motion'
import { WireSvg } from '../WireSvg/WireSvg'
import styles from './Reveal.module.css'

interface RevealProps {
  wireframe: Wireframe
  image: ShowcaseImage
  notes: Note[]
}

export function Reveal({ wireframe, image, notes }: RevealProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const pinned = useMediaQuery(PIN_QUERY)
  const [split, setSplit] = useState(50)
  const sliderId = useId()
  const ratio = image.width / image.height
  const orientation = ratio > 1.25 ? 'wide' : 'tall'

  const apply = useCallback((value: number) => {
    frameRef.current?.style.setProperty('--split', `${value}%`)
    rootRef.current?.querySelectorAll<HTMLElement>('[data-note]').forEach((note) => {
      note.dataset.on = String(Number(note.dataset.x) <= value)
    })
  }, [])

  useMotion(
    rootRef,
    (mm) => {
      mm.add(PIN_QUERY, () => {
        const track = trackRef.current
        const sticky = stickyRef.current
        if (!track || !sticky) return
        apply(0)
        ScrollTrigger.create(trackTrigger(track, sticky, (progress) => apply(Math.min(100, progress * 112))))
        return () => apply(split)
      })
    },
    [apply],
  )

  const onSlide = (value: number) => {
    setSplit(value)
    apply(value)
  }

  const frameStyle = { '--ratio': ratio, '--split': `${split}%` } as CSSProperties

  return (
    <div ref={rootRef} data-pinned={pinned}>
      <div ref={trackRef} className={styles.track}>
        <div ref={stickyRef} className={styles.sticky}>
          <div className={`container ${styles.layout}`} data-orientation={orientation}>
            <div className={styles.stage}>
              <div ref={frameRef} className={styles.frame} style={frameStyle}>
                <WireSvg frame={wireframe} className={styles.wire} />
                <img
                  className={styles.final}
                  src={image.src}
                  srcSet={image.srcSet}
                  sizes="(max-width: 1023px) 100vw, 60vw"
                  width={image.width}
                  height={image.height}
                  alt={image.alt}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
                <span className={styles.seam} aria-hidden="true">
                  <span className={styles.tagLeft}>Final</span>
                  <span className={styles.tagRight}>Wireframe</span>
                </span>
                {notes.map((note, index) => (
                  <span
                    key={note.title}
                    className={styles.pin}
                    style={{ left: `${note.x}%`, top: `${note.y}%` }}
                    data-note
                    data-x={note.x}
                    data-on={note.x <= split}
                    aria-hidden="true"
                  >
                    {index + 1}
                  </span>
                ))}
              </div>
              <label className={styles.slider} htmlFor={sliderId}>
                <span className="visually-hidden">Compare the wireframe with the final design</span>
                <input
                  id={sliderId}
                  type="range"
                  min={0}
                  max={100}
                  value={split}
                  onChange={(event) => onSlide(Number(event.target.value))}
                />
              </label>
            </div>
            <ol className={styles.notes}>
              {notes.map((note, index) => (
                <li key={note.title} className={styles.note} data-note data-x={note.x} data-on={note.x <= split}>
                  <span className={styles.noteIndex}>{padIndex(index + 1)}</span>
                  <span>
                    <strong className={styles.noteTitle}>{note.title}</strong>
                    <span className={styles.noteText}>{note.detail}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}
