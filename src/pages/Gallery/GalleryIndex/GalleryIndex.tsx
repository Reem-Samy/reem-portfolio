import { useEffect, useRef, type CSSProperties } from 'react'
import type { ShowroomStation } from '../../../data/gallery/showroom'
import { setScrollLocked } from '../../../hooks/useSmoothScroll'
import styles from './GalleryIndex.module.css'

interface GalleryIndexProps {
  open: boolean
  stations: ShowroomStation[]
  active: number
  onClose: () => void
  onSelect: (stop: number) => void
}

const pad = (value: number) => String(value).padStart(2, '0')

export function GalleryIndex({ open, stations, active, onClose, onSelect }: GalleryIndexProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const returnRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    returnRef.current = document.activeElement as HTMLElement | null
    setScrollLocked(true)
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button')
      if (!focusable || focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      setScrollLocked(false)
      returnRef.current?.focus({ preventScroll: true })
    }
  }, [onClose, open])

  return (
    <div
      ref={dialogRef}
      className={styles.index}
      data-open={open}
      inert={!open}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gallery-index-title"
      data-lenis-prevent
    >
      <div className={styles.head}>
        <p className={styles.eyebrow}>Private showroom</p>
        <h2 id="gallery-index-title" className={styles.title}>
          Index
        </h2>
        <button ref={closeRef} type="button" className={styles.close} onClick={onClose}>
          Close
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <ol className={styles.list}>
        {stations.map((station, index) => {
          const cover = station.thumb
          return (
            <li key={station.slug} style={{ '--row': index + 1 } as CSSProperties}>
              <button
                type="button"
                className={styles.item}
                data-active={index === active}
                aria-current={index === active ? 'true' : undefined}
                onClick={() => onSelect(index)}
              >
                <span className={styles.number}>{pad(index + 1)}</span>
                <span className={styles.thumb}>
                  {cover ? (
                    <img
                      src={cover.src}
                      srcSet={cover.srcSet}
                      sizes="120px"
                      width={cover.width}
                      height={cover.height}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span className={styles.initial} aria-hidden="true">
                      {station.title.charAt(0)}
                    </span>
                  )}
                </span>
                <span className={styles.text}>
                  <span className={styles.name}>{station.title}</span>
                  <span className={styles.meta}>{station.category}</span>
                </span>
                <span className={styles.count}>{station.deviceName}</span>
                <span className={styles.go} aria-hidden="true">
                  →
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
