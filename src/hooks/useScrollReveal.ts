import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, type RefObject } from 'react'

gsap.registerPlugin(ScrollTrigger)

export function useScrollReveal(ref: RefObject<HTMLElement | null>, contentKey?: string) {
  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const scrub = (target: HTMLElement) => ({
        trigger: target,
        start: 'clamp(top 92%)',
        end: 'clamp(top 62%)',
        scrub: true,
        invalidateOnRefresh: true,
      })
      gsap.utils.toArray<HTMLElement>('[data-reveal="line"]', root).forEach((line) => {
        gsap.fromTo(
          line,
          { yPercent: 105 },
          { yPercent: 0, ease: 'power3.out', scrollTrigger: scrub(line.parentElement ?? line) },
        )
      })
      gsap.utils.toArray<HTMLElement>('[data-reveal="fade"]', root).forEach((item) => {
        gsap.fromTo(
          item,
          { autoAlpha: 0, y: 32 },
          { autoAlpha: 1, y: 0, ease: 'power3.out', scrollTrigger: scrub(item) },
        )
      })
      gsap.utils.toArray<HTMLElement>('[data-reveal="rule"]', root).forEach((rule) => {
        gsap.fromTo(
          rule,
          { scaleX: 0, transformOrigin: '0 50%' },
          { scaleX: 1, ease: 'power2.inOut', scrollTrigger: scrub(rule) },
        )
      })
    })
    return () => mm.revert()
  }, [ref, contentKey])
}
