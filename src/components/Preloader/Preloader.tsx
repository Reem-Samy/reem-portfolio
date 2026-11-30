import { gsap } from 'gsap'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { CRITICAL_ASSETS, PRELOADER_TIMING } from '../../config/preloader'
import { trackPageLoad } from '../../utils/trackPageLoad'
import { LoadingMarquee } from './LoadingMarquee/LoadingMarquee'
import styles from './Preloader.module.css'
import { ProgressLogo, type ProgressLogoHandle } from './ProgressLogo/ProgressLogo'
import { REEM_LOGO_SRC } from './ProgressLogo/reemLogo'

interface PreloaderProps {
  /** Called once the exit transition has finished and the site can be shown. */
  onComplete: () => void
}

/** Easing factor for the displayed progress chasing the real progress (per 60 fps frame). */
const PROGRESS_SMOOTHING = 0.1

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1)

/**
 * Full-screen site preloader.
 *
 * - Background: the site's base colour with a faint animated film grain.
 * - Top and bottom: endless "LOADING" rows moving in opposite directions.
 * - Centre: the original REEM logo, drawn as an outline and filled with the
 *   full-colour logo from the bottom up as the page really loads (web fonts,
 *   the logo image, critical assets, and the window `load` event).
 *
 * At 100% the complete logo holds for a moment, then the rows slide away, the
 * logo fades forward, and the overlay dissolves into the page. With
 * `prefers-reduced-motion`, the rows and grain stay still and the exit is a
 * plain fade.
 */
export function Preloader({ onComplete }: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const logoRef = useRef<ProgressLogoHandle>(null)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) {
      return
    }

    const topRow = root.querySelector<HTMLElement>('[data-preloader="top"]')
    const bottomRow = root.querySelector<HTMLElement>('[data-preloader="bottom"]')
    const logoStage = root.querySelector<HTMLElement>('[data-preloader="logo"]')
    if (!topRow || !bottomRow || !logoStage) {
      return
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Keep the page behind from scrolling while the preloader is visible.
    const html = document.documentElement
    const previousOverflow = html.style.overflow
    html.style.overflow = 'hidden'

    let isActive = true
    let isFinished = false
    let realProgress = 0
    let shownProgress = 0
    const startedAt = performance.now()

    const ctx = gsap.context(() => {
      // The rows appear once the brand font is ready, so they never flash in a fallback font.
      gsap.set([topRow, bottomRow], { autoAlpha: 0 })
    }, root)

    void document.fonts.ready.then(() => {
      if (isActive) {
        ctx.add(() => gsap.to([topRow, bottomRow], { autoAlpha: 1, duration: 0.5, ease: 'power1.out' }))
      }
    })

    const stopTracking = trackPageLoad(
      [REEM_LOGO_SRC, ...CRITICAL_ASSETS],
      PRELOADER_TIMING.maxWaitMs,
      (progress) => {
        realProgress = progress
      },
    )

    logoRef.current?.setProgress(0)

    function tick() {
      if (isFinished) {
        return
      }

      // Follow the real progress, but never faster than the minimum fill duration.
      const elapsedRatio = clamp01((performance.now() - startedAt) / PRELOADER_TIMING.minProgressMs)
      const target = Math.min(realProgress, elapsedRatio)
      const step = Math.min(1, PROGRESS_SMOOTHING * gsap.ticker.deltaRatio(60))
      shownProgress += (target - shownProgress) * step

      if (target >= 1 && 1 - shownProgress < 0.003) {
        isFinished = true
        gsap.ticker.remove(tick)
        logoRef.current?.setProgress(1)
        playExit()
        return
      }

      logoRef.current?.setProgress(shownProgress)
    }

    function playExit() {
      ctx.add(() => {
        const finish = () => onCompleteRef.current()
        const exit = gsap.timeline({ delay: PRELOADER_TIMING.completeHoldS, onComplete: finish })

        if (prefersReducedMotion) {
          exit.to(root, { autoAlpha: 0, duration: 0.4, ease: 'power1.out' })
          return
        }

        exit
          .to(topRow, { yPercent: -100, autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, 0)
          .to(bottomRow, { yPercent: 100, autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, 0)
          .to(logoStage, { scale: 1.06, autoAlpha: 0, duration: 0.6, ease: 'power2.inOut' }, 0.1)
          .to(root, { autoAlpha: 0, duration: 0.5, ease: 'power1.inOut' }, 0.35)
      })
    }

    gsap.ticker.add(tick)

    return () => {
      isActive = false
      stopTracking()
      gsap.ticker.remove(tick)
      ctx.revert()
      html.style.overflow = previousOverflow
    }
  }, [])

  return (
    <div ref={rootRef} className={styles.root}>
      <div className={styles.grain} aria-hidden="true" />

      <div className={`${styles.row} ${styles.rowTop}`} data-preloader="top">
        <LoadingMarquee direction="left" />
      </div>

      <div className={styles.logoStage} data-preloader="logo">
        <ProgressLogo ref={logoRef} label="Loading website" />
      </div>

      <div className={`${styles.row} ${styles.rowBottom}`} data-preloader="bottom">
        <LoadingMarquee direction="right" />
      </div>
    </div>
  )
}
