import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, type RefObject } from 'react'
import { PIN_QUERY, trackTrigger } from './motion'

gsap.registerPlugin(ScrollTrigger)

export function useHorizontalTrack(
  trackRef: RefObject<HTMLElement | null>,
  stickyRef: RefObject<HTMLElement | null>,
  railRef: RefObject<HTMLElement | null>,
  onProgress?: (progress: number) => void,
) {
  useLayoutEffect(() => {
    const track = trackRef.current
    const sticky = stickyRef.current
    const rail = railRef.current
    if (!track || !sticky || !rail) return
    const mm = gsap.matchMedia()
    mm.add(PIN_QUERY, () => {
      const travel = () => Math.max(0, rail.scrollWidth - sticky.clientWidth)
      const size = () => {
        track.style.height = `${sticky.offsetHeight + Math.max(travel() * 1.1, window.innerHeight * 0.9)}px`
      }
      size()
      ScrollTrigger.addEventListener('refreshInit', size)
      gsap.fromTo(
        rail,
        { x: 0 },
        {
          x: () => -travel(),
          ease: 'none',
          scrollTrigger: trackTrigger(track, sticky, (progress) => onProgress?.(progress), true),
        },
      )
      return () => {
        ScrollTrigger.removeEventListener('refreshInit', size)
        track.style.height = ''
      }
    })
    return () => mm.revert()
  }, [trackRef, stickyRef, railRef, onProgress])
}
