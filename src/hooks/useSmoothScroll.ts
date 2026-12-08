import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { useEffect, useRef } from 'react'

gsap.registerPlugin(ScrollTrigger)

let activeLenis: Lenis | null = null

export function setScrollLocked(locked: boolean) {
  document.documentElement.style.overflow = locked ? 'hidden' : ''
  if (locked) activeLenis?.stop()
  else activeLenis?.start()
}

export function scrollToTop() {
  if (activeLenis) {
    activeLenis.scrollTo(0)
    return
  }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
}

export function scrollToPosition(top: number, immediate = false) {
  if (activeLenis) {
    activeLenis.scrollTo(top, { immediate })
    return
  }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top, behavior: immediate || reduce ? 'auto' : 'smooth' })
}

export function useSmoothScroll(enabled: boolean) {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.12,
      smoothWheel: true,
      syncTouch: false,
      anchors: true,
      stopInertiaOnNavigate: true,
    })
    lenisRef.current = lenis
    activeLenis = lenis

    lenis.on('scroll', () => ScrollTrigger.update())
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(500, 33)
      lenis.destroy()
      lenisRef.current = null
      activeLenis = null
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
