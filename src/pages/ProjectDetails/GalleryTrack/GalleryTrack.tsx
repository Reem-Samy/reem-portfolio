import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { MediaElement } from '../MediaElement/MediaElement'
import type { GalleryLayoutProps } from '../ProjectGallery/ProjectGallery'
import { padIndex } from '../projectFormat'
import styles from './GalleryTrack.module.css'

gsap.registerPlugin(ScrollTrigger)

const TALL_RATIO = 0.4
const DEFAULT_RATIO = 1.6

export function GalleryTrack({ items, onOpen }: GalleryLayoutProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLUListElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const [active, setActive] = useState(0)
  const [ratios, setRatios] = useState(() =>
    items.map(({ media }) => (media.width && media.height ? media.width / media.height : DEFAULT_RATIO)),
  )
  const last = items.length - 1

  const showProgress = useCallback(
    (progress: number) => {
      barRef.current?.style.setProperty('--progress', String(progress))
      setActive(Math.round(progress * last))
    },
    [last],
  )

  const handleRatio = useCallback((index: number, ratio: number) => {
    setRatios((current) => {
      if (Math.abs(current[index] - ratio) < 0.01) return current
      const next = [...current]
      next[index] = ratio
      return next
    })
  }, [])

  useEffect(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(frame)
  }, [ratios])

  useLayoutEffect(() => {
    const stage = stageRef.current
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!stage || !viewport || !track) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        track.children,
        { autoAlpha: 0, xPercent: 18 },
        {
          autoAlpha: 1,
          xPercent: 0,
          ease: 'power3.out',
          stagger: 0.06,
          scrollTrigger: { trigger: stage, start: 'top 85%', end: 'top 25%', scrub: true },
        },
      )
    })
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth)
      if (distance() < 24) return
      stage.dataset.mode = 'pinned'
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => showProgress(self.progress),
        },
      })
      return () => {
        tween.scrollTrigger?.kill()
        tween.kill()
        gsap.set(track, { clearProps: 'transform' })
        delete stage.dataset.mode
      }
    })
    return () => mm.revert()
  }, [showProgress, items.length])

  const handleScroll = () => {
    const viewport = viewportRef.current
    if (!viewport || stageRef.current?.dataset.mode === 'pinned') return
    const range = viewport.scrollWidth - viewport.clientWidth
    showProgress(range > 0 ? viewport.scrollLeft / range : 0)
  }

  return (
    <div ref={stageRef} className={styles.stage}>
      <div ref={viewportRef} className={styles.viewport} onScroll={handleScroll}>
        <ul ref={trackRef} className={styles.track}>
          {items.map((item, index) => {
            const ratio = ratios[index]
            const tall = ratio < TALL_RATIO
            return (
              <li
                key={item.media.src}
                className={styles.item}
                style={{ '--ratio': tall ? 0.5 : ratio } as CSSProperties}
              >
                <button
                  type="button"
                  className={styles.frame}
                  data-tall={tall || undefined}
                  data-cursor={tall ? 'scroll' : 'view'}
                  aria-label={`Open ${item.label}: ${item.media.alt}`}
                  onClick={() => onOpen(index)}
                >
                  <span className={styles.window}>
                    <MediaElement
                      media={item.media}
                      className={styles.media}
                      onRatio={(value) => handleRatio(index, value)}
                    />
                  </span>
                </button>
                <p className={styles.caption}>
                  <span className={styles.captionIndex}>{item.label}</span>
                  {item.media.caption && <span>{item.media.caption}</span>}
                </p>
              </li>
            )
          })}
        </ul>
      </div>
      {items.length > 1 && (
        <div className={`container ${styles.progress}`} aria-hidden="true">
          <span className={styles.counter}>
            <span className={styles.counterActive}>{padIndex(active + 1)}</span> / {padIndex(items.length)}
          </span>
          <span ref={barRef} className={styles.bar} />
        </div>
      )}
    </div>
  )
}
