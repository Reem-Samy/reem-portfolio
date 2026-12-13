import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import type { ShowcaseImage } from '../../../../data/showcase/types'
import { useReducedMotion } from '../../../../hooks/useReducedMotion'
import { supportsWebGL } from '../../../../utils/webgl'
import { StageSteps } from '../StageSteps/StageSteps'
import { STAGE_SCROLL_QUERY, useStageScroll } from '../useStageScroll'
import type { WatchSceneApi } from './watchScene'
import styles from './WatchStage.module.css'

interface WatchStageProps {
  screens: ShowcaseImage[]
  posters: ShowcaseImage[]
  title: string
}

type Status = 'loading' | 'ready' | 'fallback'

export function WatchStage({ screens, posters, title }: WatchStageProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const apiRef = useRef<WatchSceneApi | null>(null)
  const [status, setStatus] = useState<Status>(() => (supportsWebGL() ? 'loading' : 'fallback'))
  const reduceMotion = useReducedMotion()
  const count = screens.length

  const build = useCallback(
    (timeline: gsap.core.Timeline) => {
      const sticky = stickyRef.current
      if (sticky) timeline.fromTo(sticky, { '--glow-shift': 0 }, { '--glow-shift': 1, duration: count }, 0)
    },
    [count],
  )
  const handleProgress = useCallback((time: number) => apiRef.current?.setTime(time), [])
  const { active, goTo } = useStageScroll(trackRef, stickyRef, { count, build, onProgress: handleProgress })

  useEffect(() => {
    const host = canvasRef.current
    if (!host || !supportsWebGL()) return
    let disposed = false
    let visibility: IntersectionObserver | null = null

    const start = async () => {
      try {
        const { createWatchScene } = await import('./watchScene')
        if (disposed) return
        const api = createWatchScene(host, {
          screens: screens.map(({ src, width, height }) => ({ src, width, height })),
          motion: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          onReady: () => {
            if (!disposed) setStatus('ready')
          },
        })
        apiRef.current = api
        api.setTime(0.5, true)
        visibility = new IntersectionObserver(([entry]) => api.setActive(entry.isIntersecting), { rootMargin: '120px' })
        visibility.observe(host)
      } catch {
        if (!disposed) setStatus('fallback')
      }
    }
    void start()

    return () => {
      disposed = true
      visibility?.disconnect()
      apiRef.current?.dispose()
      apiRef.current = null
    }
  }, [screens])

  useEffect(() => {
    apiRef.current?.setMotion(!reduceMotion)
  }, [reduceMotion, status])

  useEffect(() => {
    if (window.matchMedia(STAGE_SCROLL_QUERY).matches) return
    apiRef.current?.setTime(active + 0.5, reduceMotion)
  }, [active, reduceMotion, status])

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || reduceMotion) return
    const bounds = event.currentTarget.getBoundingClientRect()
    apiRef.current?.setPointer(
      ((event.clientX - bounds.left) / bounds.width - 0.5) * 2,
      ((event.clientY - bounds.top) / bounds.height - 0.5) * 2,
    )
  }

  const handlePointerLeave = () => apiRef.current?.setPointer(0, 0)

  return (
    <div ref={trackRef} className={styles.track} style={{ '--steps': count } as CSSProperties}>
      <div ref={stickyRef} className={styles.sticky}>
        <figure
          className={styles.scene}
          data-hero="visual"
          data-status={status}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <span className={styles.glow} aria-hidden="true" />
          <div className={styles.posters} aria-hidden={status === 'ready' || undefined}>
            {posters.map((poster, index) => (
              <img
                key={poster.src}
                className={styles.poster}
                src={poster.src}
                width={poster.width}
                height={poster.height}
                alt={index === active ? poster.alt : ''}
                data-shown={index === active || undefined}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
                draggable={false}
              />
            ))}
          </div>
          <div
            ref={canvasRef}
            className={styles.canvas}
            role="img"
            aria-label={`Interactive 3D smartwatch model showing the ${screens[active].caption ?? 'current'} screen`}
            aria-hidden={status !== 'ready' || undefined}
          />
          {status === 'fallback' && (
            <figcaption className={styles.notice}>3D view unavailable in this browser. Showing the mockups instead.</figcaption>
          )}
        </figure>
        <StageSteps
          labels={screens.map((screen) => screen.caption ?? screen.alt)}
          active={active}
          label={`${title} screens`}
          onSelect={goTo}
        />
      </div>
    </div>
  )
}
