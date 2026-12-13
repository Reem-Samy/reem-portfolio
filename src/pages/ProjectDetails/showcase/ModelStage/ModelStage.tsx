import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../../../../hooks/useReducedMotion'
import { supportsWebGL } from '../../../../utils/webgl'
import type { ModelSpec, ModelView, SectionHeading, ShowcaseImage } from '../../../../data/showcase/types'
import { ShowcaseImg } from '../ShowcaseImg/ShowcaseImg'
import { ShowcaseSection } from '../ShowcaseSection/ShowcaseSection'
import type { ModelSceneApi } from './modelScene'
import styles from './ModelStage.module.css'

gsap.registerPlugin(ScrollTrigger)

interface ModelStageProps {
  id: string
  heading: SectionHeading
  model: string
  tone: 'studio' | 'glass'
  views: ModelView[]
  specs: ModelSpec[]
  poster: ShowcaseImage
}

type Status = 'idle' | 'loading' | 'ready' | 'fallback' | 'error'

export function ModelStage({ id, heading, model, tone, views, specs, poster }: ModelStageProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const apiRef = useRef<ModelSceneApi | null>(null)
  const followScrollRef = useRef(true)
  const reducedMotion = useReducedMotion()
  const [status, setStatus] = useState<Status>('idle')
  const [progress, setProgress] = useState(0)
  const [wireframe, setWireframe] = useState(false)
  const [autoRotate, setAutoRotate] = useState(!reducedMotion)
  const [activeView, setActiveView] = useState<string | null>(null)

  useEffect(() => {
    const host = canvasRef.current
    const stage = stageRef.current
    if (!host || !stage) return
    let disposed = false
    let visibility: IntersectionObserver | null = null

    const start = async () => {
      const { createModelScene } = await import('./modelScene')
      if (disposed) return
      if (!supportsWebGL()) {
        setStatus('fallback')
        return
      }
      setStatus('loading')
      try {
        const api = await createModelScene(host, {
          url: model,
          tone,
          autoRotate: false,
          onProgress: (ratio) => setProgress(ratio),
        })
        if (disposed) {
          api.dispose()
          return
        }
        apiRef.current = api
        setStatus('ready')
        visibility = new IntersectionObserver(([entry]) => api.setActive(entry.isIntersecting), { rootMargin: '120px' })
        visibility.observe(stage)
      } catch {
        if (!disposed) setStatus('error')
      }
    }

    const lazy = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        lazy.disconnect()
        void start()
      },
      { rootMargin: '400px' },
    )
    lazy.observe(stage)

    return () => {
      disposed = true
      lazy.disconnect()
      visibility?.disconnect()
      apiRef.current?.dispose()
      apiRef.current = null
    }
  }, [model, tone])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage || status !== 'ready' || reducedMotion) return
    const trigger = ScrollTrigger.create({
      trigger: stage,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        if (followScrollRef.current) apiRef.current?.setScrollYaw((self.progress - 0.5) * Math.PI * 0.9)
      },
    })
    return () => trigger.kill()
  }, [status, reducedMotion])

  useEffect(() => {
    apiRef.current?.setAutoRotate(autoRotate)
  }, [autoRotate, status])

  useEffect(() => {
    apiRef.current?.setWireframe(wireframe)
  }, [wireframe, status])

  const holdPose = () => {
    followScrollRef.current = false
    apiRef.current?.setScrollYaw(0)
  }

  const chooseView = (view: ModelView) => {
    setActiveView(view.label)
    setAutoRotate(false)
    holdPose()
    apiRef.current?.setView(view.azimuth, view.elevation)
  }

  const reset = () => {
    setActiveView(null)
    holdPose()
    apiRef.current?.reset()
  }

  const interactive = status === 'ready'
  const showPoster = status === 'fallback' || status === 'error'

  return (
    <ShowcaseSection id={id} heading={heading} tone="deep">
      <div className={styles.layout}>
        <div ref={stageRef} className={styles.stage} data-tone={tone} data-status={status} data-reveal="fade">
          <div
            ref={canvasRef}
            className={styles.canvas}
            role="img"
            aria-label={interactive ? `Interactive 3D model: ${poster.alt}. Drag to orbit.` : poster.alt}
            data-cursor={interactive ? 'Drag' : undefined}
          />
          {!interactive && !showPoster && (
            <div className={styles.loading} aria-live="polite">
              <ShowcaseImg image={poster} className={styles.posterGhost} decorative sizes="(max-width: 1023px) 92vw, 60vw" />
              <span className={styles.meter}>
                <span style={{ transform: `scaleX(${progress})` }} />
              </span>
              <span className={styles.loadingText}>Loading model {Math.round(progress * 100)}%</span>
            </div>
          )}
          {showPoster && (
            <div className={styles.poster}>
              <ShowcaseImg image={poster} sizes="(max-width: 1023px) 92vw, 60vw" />
              <p className={styles.notice}>
                {status === 'fallback'
                  ? 'This browser can’t display WebGL, so a still render is shown instead of the interactive model.'
                  : 'The interactive model couldn’t load, so a still render is shown instead.'}
              </p>
            </div>
          )}
          {interactive && (
            <p className={styles.hint} aria-hidden="true">
              Drag to orbit
            </p>
          )}
          <div className={styles.toolbar} role="toolbar" aria-label="Model controls">
            <button type="button" className={styles.tool} onClick={() => apiRef.current?.zoom(0.8)} disabled={!interactive} aria-label="Zoom in">
              +
            </button>
            <button type="button" className={styles.tool} onClick={() => apiRef.current?.zoom(1.25)} disabled={!interactive} aria-label="Zoom out">
              −
            </button>
            <button
              type="button"
              className={styles.tool}
              data-wide
              aria-pressed={autoRotate}
              onClick={() => setAutoRotate((value) => !value)}
              disabled={!interactive}
            >
              Auto-rotate
            </button>
            <button
              type="button"
              className={styles.tool}
              data-wide
              aria-pressed={wireframe}
              onClick={() => setWireframe((value) => !value)}
              disabled={!interactive}
            >
              Wireframe
            </button>
            <button type="button" className={styles.tool} data-wide onClick={reset} disabled={!interactive}>
              Reset
            </button>
          </div>
        </div>

        <aside className={styles.panel}>
          <div className={styles.group} data-reveal="fade">
            <h3 className={styles.groupTitle}>Views</h3>
            <div className={styles.views}>
              {views.map((view) => (
                <button
                  key={view.label}
                  type="button"
                  className={styles.view}
                  aria-pressed={activeView === view.label}
                  onClick={() => chooseView(view)}
                  disabled={!interactive}
                >
                  {view.label}
                </button>
              ))}
            </div>
          </div>
          <dl className={styles.specs} data-reveal="fade">
            {specs.map((spec) => (
              <div key={spec.label} className={styles.spec}>
                <dt>{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </ShowcaseSection>
  )
}
