import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { setScrollLocked } from '../../../hooks/useSmoothScroll'
import { MediaElement } from '../MediaElement/MediaElement'
import type { GalleryItem } from '../ProjectGallery/ProjectGallery'
import { padIndex } from '../projectFormat'
import styles from './ProjectLightbox.module.css'

interface ProjectLightboxProps {
  items: GalleryItem[]
  index: number | null
  onIndexChange: (index: number) => void
  onClose: () => void
}

function ChevronIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d={direction === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} strokeLinecap="square" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" strokeLinecap="square" />
    </svg>
  )
}

export function ProjectLightbox({ items, index, onIndexChange, onClose }: ProjectLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const lockedRef = useRef(false)
  const [tall, setTall] = useState(false)
  const open = index !== null
  const item = index !== null ? items[index] : null
  const many = items.length > 1

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      setScrollLocked(true)
      lockedRef.current = true
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  useEffect(
    () => () => {
      if (lockedRef.current) setScrollLocked(false)
    },
    [],
  )

  const step = (delta: number) => {
    if (index === null) return
    setTall(false)
    onIndexChange((index + delta + items.length) % items.length)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (!many) return
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      step(1)
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      step(-1)
    }
  }

  const handleClose = () => {
    setScrollLocked(false)
    lockedRef.current = false
    setTall(false)
    onClose()
  }

  const handleBackdrop = (event: MouseEvent<HTMLElement>) => {
    if (event.target === event.currentTarget) dialogRef.current?.close()
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.lightbox}
      aria-label={item ? `${item.label}: ${item.media.alt}` : 'Project visual'}
      onClose={handleClose}
      onKeyDown={handleKeyDown}
      onClick={handleBackdrop}
      data-lenis-prevent
    >
      {item && (
        <>
          <div className={styles.bar}>
            <p className={styles.meta}>
              <span className={styles.metaIndex}>{item.label}</span>
              {item.media.caption && <span>{item.media.caption}</span>}
            </p>
            <p className={styles.counter} aria-live="polite">
              {padIndex((index ?? 0) + 1)} / {padIndex(items.length)}
            </p>
            <button type="button" className={styles.icon} onClick={() => dialogRef.current?.close()} aria-label="Close">
              <CloseIcon />
            </button>
          </div>
          <figure className={styles.figure} data-tall={tall || undefined} onClick={handleBackdrop}>
            <MediaElement
              key={item.media.src}
              media={item.media}
              className={styles.media}
              eager
              controls
              onRatio={(ratio) => setTall(ratio < 0.85)}
            />
          </figure>
          {many && (
            <div className={styles.nav}>
              <button type="button" className={styles.icon} onClick={() => step(-1)} aria-label="Previous visual">
                <ChevronIcon direction="left" />
              </button>
              <button type="button" className={styles.icon} onClick={() => step(1)} aria-label="Next visual">
                <ChevronIcon direction="right" />
              </button>
            </div>
          )}
        </>
      )}
    </dialog>
  )
}
