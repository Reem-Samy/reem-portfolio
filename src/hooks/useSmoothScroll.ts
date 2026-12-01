import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { useEffect, useRef } from 'react'

gsap.registerPlugin(ScrollTrigger)

/**
 * Site-wide smooth scrolling with Lenis, driven by GSAP's ticker so
 * ScrollTrigger animations read the same scroll position every frame.
 *
 * - Wheel and trackpad input is smoothed; touch keeps the device's native
 *   momentum, and keyboard scrolling and anchor links still work.
 * - With `prefers-reduced-motion`, Lenis is not started: scrolling is native.
 * - `enabled` pauses it (for example while the preloader is showing).
 */
export function useSmoothScroll(enabled: boolean) {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lenis = new Lenis({
      autoRaf: false,
      // Short ease-out glide: smooth acceleration without a floaty delay.
      lerp: 0.12,
      smoothWheel: true,
      syncTouch: false,
      anchors: true,
      stopInertiaOnNavigate: true,
    })
    lenisRef.current = lenis

    lenis.on('scroll', () => ScrollTrigger.update())
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    // Lenis already smooths frame timing; GSAP's lag smoothing would make them drift apart.
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(500, 33)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  useEffect(() => {
    const lenis = lenisRef.current
    if (!lenis) return
    if (enabled) {
      lenis.start()
      ScrollTrigger.refresh()
    } else {
      lenis.stop()
    }
  }, [enabled])
}
