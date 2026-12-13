import { gsap } from 'gsap'
import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { createDotArt, type DotArtEngine, type DotShape } from './dotArtEngine'
import styles from './DotArt.module.css'

interface DotArtProps {
  shapes: DotShape[]
  active?: boolean
  reveal?: 'view' | 'mount' | 'none'
  revealDelay?: number
  form?: number
  fit?: number
  interactive?: boolean
  className?: string
}

export function DotArt({
  shapes,
  active = true,
  reveal = 'view',
  revealDelay = 0,
  form,
  fit,
  interactive = true,
  className,
}: DotArtProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<DotArtEngine | null>(null)
  const visibleRef = useRef(false)
  const activeRef = useRef(active)
  const formRef = useRef(form)
  const wakeRef = useRef<() => void>(() => undefined)
  const reduced = useReducedMotion()
  const controlled = form !== undefined

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    if (!canvas || !host) return
    const engine = createDotArt(canvas, shapes, { fit, interactive, still: reduced })
    engineRef.current = engine
    engine.setActive(activeRef.current)
    let built = false
    let running = false

    const tick = (_time: number, deltaMs: number) => {
      if (!engine.frame(deltaMs)) stop()
    }
    const start = () => {
      if (running || !visibleRef.current) return
      running = true
      gsap.ticker.add(tick)
    }
    const stop = () => {
      if (!running) return
      running = false
      gsap.ticker.remove(tick)
    }

    const ensureBuilt = () => {
      if (built) return
      engine.build()
      built = true
      if (formRef.current !== undefined) engine.setForm(formRef.current)
      else if (reveal === 'mount' || reveal === 'none' || reduced) engine.setForm(1)
    }

    let revealed = false
    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting
        if (entry.isIntersecting) {
          ensureBuilt()
          if (reveal === 'view' && !controlled && !revealed) {
            revealed = true
            engine.reveal(revealDelay)
          }
          start()
        } else stop()
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    observer.observe(canvas)
    wakeRef.current = start

    let resizeTimer = 0
    const resize = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(() => {
        if (!built) return
        engine.build()
        start()
      }, 120)
    })
    resize.observe(canvas)

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      engine.setPointer(
        ((event.clientX - rect.left) * canvas.clientWidth) / rect.width,
        ((event.clientY - rect.top) * canvas.clientHeight) / rect.height,
      )
      start()
    }
    const onLeave = () => {
      engine.clearPointer()
      start()
    }
    if (interactive && !reduced) {
      host.addEventListener('pointermove', onMove)
      host.addEventListener('pointerleave', onLeave)
    }

    return () => {
      stop()
      observer.disconnect()
      resize.disconnect()
      window.clearTimeout(resizeTimer)
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
      engineRef.current = null
      wakeRef.current = () => undefined
    }
  }, [shapes, fit, interactive, reduced, reveal, revealDelay, controlled])

  useEffect(() => {
    activeRef.current = active
    engineRef.current?.setActive(active)
    wakeRef.current()
  }, [active])

  useEffect(() => {
    formRef.current = form
    if (form === undefined) return
    engineRef.current?.setForm(form)
    wakeRef.current()
  }, [form])

  return <canvas ref={canvasRef} className={[styles.canvas, className].filter(Boolean).join(' ')} aria-hidden="true" />
}
