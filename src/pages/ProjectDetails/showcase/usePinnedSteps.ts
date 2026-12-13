import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { scrollToPosition } from '../../../hooks/useSmoothScroll'

gsap.registerPlugin(ScrollTrigger)

interface PinnedStepsOptions {
  perStep?: number
  minWidth?: number
}

export function usePinnedSteps(
  stageRef: RefObject<HTMLElement | null>,
  count: number,
  { perStep = 0.8, minWidth = 768 }: PinnedStepsOptions = {},
) {
  const [active, setActive] = useState(0)
  const triggerRef = useRef<ScrollTrigger | null>(null)

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage || count < 2) return
    const mm = gsap.matchMedia()
    mm.add(`(prefers-reduced-motion: no-preference) and (min-width: ${minWidth}px)`, () => {
      stage.dataset.mode = 'pinned'
      const trigger = ScrollTrigger.create({
        trigger: stage,
        start: 'top top',
        end: () => `+=${window.innerHeight * perStep * count}`,
        pin: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          stage.style.setProperty('--progress', self.progress.toFixed(4))
          setActive(Math.min(count - 1, Math.floor(self.progress * count)))
        },
      })
      triggerRef.current = trigger
      return () => {
        triggerRef.current = null
        delete stage.dataset.mode
        stage.style.removeProperty('--progress')
      }
    })
    return () => mm.revert()
  }, [stageRef, count, perStep, minWidth])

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
