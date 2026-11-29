import { gsap } from 'gsap'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { CRITICAL_ASSETS, PRELOADER_TIMING } from '../../config/preloader'
import { trackPageLoad } from '../../utils/trackPageLoad'
import styles from './Preloader.module.css'

interface PreloaderProps {
  /** Called once the exit animation has finished and the site can be shown. */
  onComplete: () => void
}

/** Easing factor for the displayed percentage chasing the real progress (per 60 fps frame). */
const PROGRESS_SMOOTHING = 0.12
/** Initial lean of the sweep (degrees); it straightens as loading progresses. */
const START_SKEW_DEG = 5
/** Progress (0–1) at which the bar starts drifting right. */
const DRIFT_START = 0.75
/** Share of the viewport width the bar has travelled when loading reaches 100%. */
const DRIFT_DISTANCE = 0.42
/** Duration of the final sweep that carries the bar off the right edge (seconds). */
const EXIT_DURATION = 0.75

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1)

/**
 * Full-screen site preloader: a vertical progress bar with a solid panel to
 * its right that hides the site.
 *
 * Sequence:
 * 1. The bar rests at the left edge with a slight lean, showing the real
 *    page-load percentage (fonts, window load, critical assets) at the top and
 *    "Loading..." at the bottom. The lean straightens as loading progresses.
 * 2. In the last quarter of loading the bar starts drifting right, uncovering
 *    the site to its left.
 * 3. At 100% the bar sweeps off the right edge, revealing the whole site.
 *
 * With `prefers-reduced-motion`, the movement is replaced by a simple fade.
 */
export function Preloader({ onComplete }: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) {
      return
    }

    const find = <T extends Element>(name: string): T | null =>
      root.querySelector<T>(`[data-preloader="${name}"]`)

    const sweep = find<HTMLElement>('sweep')
    const bar = find<HTMLElement>('bar')
    const percentText = find<HTMLElement>('percent')

    if (!sweep || !bar || !percentText) {
      return
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Keep the page behind from scrolling while the preloader is visible.
    const html = document.documentElement
    const previousOverflow = html.style.overflow
    html.style.overflow = 'hidden'

    let realProgress = 0
    let shownProgress = 0
    let lastRoundedPercent = -1
    const startedAt = performance.now()
    let isFinished = false

    const stopTracking = trackPageLoad(CRITICAL_ASSETS, PRELOADER_TIMING.maxWaitMs, (progress) => {
      realProgress = progress
    })

    // quickSetter is GSAP's fast per-frame property setter; its return type is untyped.
    const setSweepX = gsap.quickSetter(sweep, 'x', 'px') as (value: number) => void
    const setSweepSkew = gsap.quickSetter(sweep, 'skewX', 'deg') as (value: number) => void

    /** Positions the sweep and updates the label for a progress value (0–1). */
    const renderProgress = (progress: number) => {
      if (!prefersReducedMotion) {
        const drift = clamp01((progress - DRIFT_START) / (1 - DRIFT_START))
        setSweepX(window.innerWidth * DRIFT_DISTANCE * drift * drift)
        setSweepSkew(START_SKEW_DEG * (1 - Math.sin((clamp01(progress / 0.7) * Math.PI) / 2)))
      }

      const rounded = Math.round(progress * 100)
      if (rounded !== lastRoundedPercent) {
        lastRoundedPercent = rounded
        percentText.textContent = `${rounded}%`
        bar.setAttribute('aria-valuenow', String(rounded))
      }
    }

    renderProgress(0)

    const ctx = gsap.context(() => {}, root)

    function tick() {
      if (isFinished) {
        return
      }

      const elapsedRatio = clamp01((performance.now() - startedAt) / PRELOADER_TIMING.minProgressMs)
      const target = Math.min(realProgress, elapsedRatio)
      const step = Math.min(1, PROGRESS_SMOOTHING * gsap.ticker.deltaRatio(60))
      shownProgress += (target - shownProgress) * step

      if (realProgress >= 1 && elapsedRatio >= 1 && 1 - shownProgress < 0.004) {
        isFinished = true
        renderProgress(1)
        gsap.ticker.remove(tick)
        playExit()
        return
      }

      renderProgress(shownProgress)
    }

    function playExit() {
      ctx.add(() => {
        const finish = () => onCompleteRef.current()

        if (prefersReducedMotion) {
          gsap.to(root, { autoAlpha: 0, duration: 0.4, delay: 0.15, onComplete: finish })
          return
        }

        // Continue the drift into a full sweep off the right edge.
        gsap.to(sweep, {
          x: () => window.innerWidth,
          skewX: 0,
          duration: EXIT_DURATION,
          ease: 'power2.out',
          onComplete: finish,
        })
      })
    }

    gsap.ticker.add(tick)

    return () => {
      stopTracking()
      gsap.ticker.remove(tick)
      ctx.revert()
      html.style.overflow = previousOverflow
    }
  }, [])

  return (
    <div ref={rootRef} className={styles.root}>
      <div className={styles.sweep} data-preloader="sweep">
        <div
          className={styles.bar}
          data-preloader="bar"
          role="progressbar"
          aria-label="Loading website"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
        >
          <p className={styles.percent} data-preloader="percent" aria-hidden="true">
            0%
          </p>
          <p className={styles.loading} aria-hidden="true">
            Loading...
          </p>
        </div>
        <div className={styles.panel} />
      </div>
    </div>
  )
}
