import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, type RefObject } from 'react'

gsap.registerPlugin(ScrollTrigger)

/**
 * Scroll-scrubbed reveals for editorial sections (reference: aerukart.com).
 * Mark elements inside the section with `data-reveal`:
 *
 * - `data-reveal="line"`: a heading line rising out of its mask (wrap it in an
 *   element with `overflow: hidden`).
 * - `data-reveal="fade"`: fades in while rising 32px.
 * - `data-reveal="rule"`: a hairline drawing out from the left.
 *
 * Each element reveals as it crosses the lower part of the screen and
 * reverses when scrolling back. Nothing is pinned. With reduced motion every
 * element is simply shown.
 *
 * `contentKey`: pass a value that changes when content loaded later (from
 * Supabase, say) is rendered, so its elements are set up too.
 */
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
