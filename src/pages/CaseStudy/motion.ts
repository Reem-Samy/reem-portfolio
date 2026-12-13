import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useLayoutEffect, useState, type DependencyList, type RefObject } from 'react'
import { STAGE_SCROLL_QUERY } from '../ProjectDetails/HeroStage/useStageScroll'

gsap.registerPlugin(ScrollTrigger)

export const MOTION_QUERY = '(prefers-reduced-motion: no-preference)'
export const PIN_QUERY = STAGE_SCROLL_QUERY

export function useMotion(
  ref: RefObject<HTMLElement | null>,
  build: (mm: gsap.MatchMedia, root: HTMLElement) => void,
  deps: DependencyList = [],
) {
  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const mm = gsap.matchMedia(root)
    build(mm, root)
    return () => mm.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const list = window.matchMedia(query)
    const update = () => setMatches(list.matches)
    update()
    list.addEventListener('change', update)
    return () => list.removeEventListener('change', update)
  }, [query])
  return matches
}

export const stickyTop = (sticky: HTMLElement) => parseFloat(getComputedStyle(sticky).top) || 0

export function trackTrigger(
  track: HTMLElement,
  sticky: HTMLElement,
  onUpdate: (progress: number) => void,
  scrub: number | boolean = 0.6,
) {
  return {
    trigger: track,
    start: () => `top ${stickyTop(sticky)}px`,
    end: () => `bottom ${stickyTop(sticky) + sticky.offsetHeight}px`,
    scrub,
    invalidateOnRefresh: true,
    onUpdate: (self: ScrollTrigger) => onUpdate(self.progress),
  }
}

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
