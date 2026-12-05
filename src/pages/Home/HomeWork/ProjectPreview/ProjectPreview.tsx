import { gsap } from 'gsap'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '../../../../config/navigation'
import type { ProjectSummary } from '../../../../services/projects'
import styles from './ProjectPreview.module.css'

export interface PreviewOrigin {
  /** The clicked cover's box, relative to the preview area. */
  left: number
  top: number
  width: number
  height: number
}

interface ProjectPreviewProps {
  project: ProjectSummary
  origin: PreviewOrigin
  /** Called after the close animation; returns where the cover is now (to animate back to). */
  onClose: () => void
  getReturnOrigin: () => PreviewOrigin | null
}

/** Space reserved under the image for the name and type. */
const CAPTION_SPACE = 76
const MARGIN = 12

/**
 * First step of opening a project (React Bits Circular Gallery "open"
 * interaction): the clicked portrait cover expands into the project's
 * landscape preview, centred in the gallery, with its name and type beneath.
 * The image keeps its own proportions; during the expansion it is cropped
 * like the portrait card and widens into the full landscape frame.
 *
 * Second step: clicking the preview opens the project page. Escape, a click
 * outside, or the close button collapse it back into the gallery.
 */
export function ProjectPreview({ project, origin, onClose, getReturnOrigin }: ProjectPreviewProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLAnchorElement>(null)
  const captionRef = useRef<HTMLDivElement>(null)
  const closingRef = useRef(false)
  const [aspect, setAspect] = useState<number | null>(null)
  const imageUrl = project.previewUrl ?? project.coverUrl

  // Know the image's real proportions before expanding.
  useEffect(() => {
    if (!imageUrl) return
    let alive = true
    const image = new Image()
    image.src = imageUrl
    const done = () => alive && setAspect(image.naturalWidth / Math.max(1, image.naturalHeight) || 16 / 9)
    image.decode().then(done, done)
    return () => {
      alive = false
    }
  }, [imageUrl])

  // Expand from the clicked cover to the centred landscape frame.
  useLayoutEffect(() => {
    const root = rootRef.current
    const frame = frameRef.current
    const caption = captionRef.current
    if (!root || !frame || !caption || aspect === null) return
    const area = root.getBoundingClientRect()
    const width = Math.min(area.width - MARGIN * 2, (area.height - CAPTION_SPACE - MARGIN) * aspect, 1280)
    const height = width / aspect
    const target = {
      left: (area.width - width) / 2,
      top: Math.max(MARGIN, (area.height - CAPTION_SPACE - height) / 2),
      width,
      height,
    }
    gsap.set(caption, { top: target.top + height + 14, autoAlpha: 0, y: 8 })
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ctx = gsap.context(() => {
      gsap.fromTo(
        frame,
        { ...origin, autoAlpha: 1 },
        { ...target, duration: reduce ? 0 : 0.7, ease: 'power3.inOut' },
      )
      gsap.to(caption, { autoAlpha: 1, y: 0, duration: reduce ? 0 : 0.35, delay: reduce ? 0 : 0.45 })
    })
    frame.focus({ preventScroll: true })
    return () => ctx.revert()
  }, [aspect, origin])

  const close = () => {
    const frame = frameRef.current
    if (closingRef.current || !frame) return
    closingRef.current = true
    const back = getReturnOrigin() ?? origin
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    gsap.to(captionRef.current, { autoAlpha: 0, duration: reduce ? 0 : 0.2 })
    gsap.to(frame, { ...back, duration: reduce ? 0 : 0.55, ease: 'power3.inOut', onComplete: onClose })
  }

  // Escape closes the preview.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      close()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  })

  return (
    <div
      ref={rootRef}
      className={styles.preview}
      role="dialog"
      aria-modal="false"
      aria-label={`${project.title} preview`}
    >
      {/* A click anywhere outside the image closes the preview. */}
      <button type="button" className={styles.backdrop} tabIndex={-1} aria-hidden="true" onClick={close} />

      <Link
        ref={frameRef}
        to={ROUTES.project(project.slug)}
        className={styles.frame}
        data-cursor="explore"
        style={{ visibility: aspect === null ? 'hidden' : undefined }}
        aria-label={`Open the ${project.title} project`}
        draggable={false}
      >
        {imageUrl ? <img className={styles.image} src={imageUrl} alt="" draggable={false} /> : null}
      </Link>

      <div ref={captionRef} className={styles.caption}>
        <p className={styles.title}>{project.title}</p>
        <p className={styles.label}>{project.label}</p>
      </div>

      <button type="button" className={styles.close} onClick={close}>
        <span className="visually-hidden">Close preview</span>
        <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
          <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  )
}
