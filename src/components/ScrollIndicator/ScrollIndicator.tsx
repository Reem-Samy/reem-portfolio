import { useEffect, useRef, useState } from 'react'
import { scrollToPosition } from '../../hooks/useSmoothScroll'
import styles from './ScrollIndicator.module.css'

const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight)

export function ScrollIndicator() {
  const trackRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLSpanElement>(null)
  const [scrollable, setScrollable] = useState(() => maxScroll() > 0)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    const track = trackRef.current
    const thumb = thumbRef.current
    if (!track || !thumb) return

    let frame = 0
    const travel = () => Math.max(0, track.clientHeight - thumb.offsetHeight)
    const update = () => {
      frame = 0
      const max = maxScroll()
      setScrollable(max > 0)
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      thumb.style.translate = `0 ${progress * travel()}px`
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    let grabOffset = 0
    const scrollFor = (clientY: number) => {
      const room = travel()
      if (room <= 0) return 0
      const position = clientY - track.getBoundingClientRect().top - grabOffset
      return (Math.min(room, Math.max(0, position)) / room) * maxScroll()
    }
    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      event.preventDefault()
      const thumbBox = thumb.getBoundingClientRect()
      const onThumb = event.clientY >= thumbBox.top - 6 && event.clientY <= thumbBox.bottom + 6
      if (onThumb) {
        grabOffset = event.clientY - thumbBox.top
        track.setPointerCapture(event.pointerId)
        setDragging(true)
      } else {
        grabOffset = thumb.offsetHeight / 2
        scrollToPosition(scrollFor(event.clientY))
      }
    }
    const onPointerMove = (event: PointerEvent) => {
      if (track.hasPointerCapture(event.pointerId)) scrollToPosition(scrollFor(event.clientY), true)
    }
    const onPointerUp = (event: PointerEvent) => {
      if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId)
      setDragging(false)
    }

    const resizeObserver = new ResizeObserver(schedule)
    resizeObserver.observe(document.body)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    track.addEventListener('pointerdown', onPointerDown)
    track.addEventListener('pointermove', onPointerMove)
    track.addEventListener('pointerup', onPointerUp)
    track.addEventListener('pointercancel', onPointerUp)
    update()

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      track.removeEventListener('pointerdown', onPointerDown)
      track.removeEventListener('pointermove', onPointerMove)
      track.removeEventListener('pointerup', onPointerUp)
      track.removeEventListener('pointercancel', onPointerUp)
    }
  }, [])

  return (
    <div
      ref={trackRef}
      className={styles.indicator}
      data-hidden={!scrollable || undefined}
      data-dragging={dragging || undefined}
      aria-hidden="true"
    >
      <span ref={thumbRef} className={styles.thumb} />
    </div>
  )
}
