import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { scrollToPosition } from '../../../hooks/useSmoothScroll'

gsap.registerPlugin(ScrollTrigger)

export const STAGE_SCROLL_QUERY = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)'

interface StageScrollOptions {
  count: number
  build: (timeline: gsap.core.Timeline) => void
  onProgress?: (time: number) => void
}

export function useStageScroll(
  trackRef: RefObject<HTMLElement | null>,
  stickyRef: RefObject<HTMLElement | null>,
  { count, build, onProgress }: StageScrollOptions,
) {
  const [active, setActive] = useState(0)
  const triggerRef = useRef<ScrollTrigger | null>(null)

  useLayoutEffect(() => {
    const track = trackRef.current
    const sticky = stickyRef.current
    if (!track || !sticky || count < 2) return
    const mm = gsap.matchMedia()
    mm.add(STAGE_SCROLL_QUERY, () => {
      const timeline = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
      build(timeline)
      timeline.set({}, {}, count)
      const stickyTop = () => parseFloat(getComputedStyle(sticky).top) || 0
      const trigger = ScrollTrigger.create({
        trigger: track,
        start: () => `top ${stickyTop()}px`,
        end: () => `bottom ${stickyTop() + sticky.offsetHeight}px`,
        animation: timeline,
        scrub: 0.7,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const time = self.progress * count
          setActive(Math.min(count - 1, Math.floor(time)))
          onProgress?.(time)
        },
      })
      triggerRef.current = trigger
      return () => {
        triggerRef.current = null
      }
    })
    return () => mm.revert()
  }, [trackRef, stickyRef, count, build, onProgress])

  const goTo = useCallback(
    (index: number) => {
      const trigger = triggerRef.current
      if (!trigger) {
        setActive(index)
        return
      }
      scrollToPosition(trigger.start + (trigger.end - trigger.start) * ((index + 0.5) / count))
    },
    [count],
  )

  return { active, goTo }
}
