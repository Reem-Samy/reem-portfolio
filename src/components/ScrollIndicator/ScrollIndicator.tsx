import { useEffect, useRef, useState } from 'react'
import { scrollToPosition } from '../../hooks/useSmoothScroll'
import styles from './ScrollIndicator.module.css'

/** Scrollable distance of the page in px (0 when it fits the screen). */
const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight)

/**
 * Site-wide scroll indicator (reference: moisez.com). It replaces the native
 * scrollbar, which is hidden in global.css: a short hairline track in the
 * lower-right corner with a narrow solid thumb that travels down it as the
 * page scrolls.
 *
 * With a mouse it still works as a scrollbar: drag the thumb to scroll, or
 * click the track to glide to that point. On touch screens it only shows the
 * position, so it never catches a swipe. Keyboard, wheel and touch scrolling
 * are untouched. It hides itself when the page doesn't scroll, and it is
 * decorative for assistive technology (the page scrolls natively).
 */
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
    /** Distance the thumb travels: the track minus the thumb itself. */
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

    // Dragging: the page follows the pointer, keeping the point where the thumb was grabbed.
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
        // A click on the track glides there, centring the thumb on the pointer.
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

    // The page grows and shrinks as images load and routes change: watch its height too.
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
