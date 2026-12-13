import { gsap } from 'gsap'
import { useCallback, useRef, type CSSProperties } from 'react'
import type { ScreenRect, ShowcaseImage } from '../../../../data/showcase/types'
import { StageSteps } from '../StageSteps/StageSteps'
import { useStageScroll } from '../useStageScroll'
import styles from './PhoneStage.module.css'

interface PhoneStageProps {
  frames: ShowcaseImage[]
  screen: ScreenRect
  title: string
}

const POSES = [
  { rotateY: -24, rotateX: 12, rotateZ: -5, xPercent: 10, yPercent: 3, z: -140 },
  { rotateY: 18, rotateX: -5, rotateZ: 3, xPercent: -8, yPercent: 0, z: 0 },
  { rotateY: -14, rotateX: 8, rotateZ: -2.5, xPercent: 7, yPercent: -2, z: 60 },
  { rotateY: 12, rotateX: 4, rotateZ: 2, xPercent: -6, yPercent: 1, z: -40 },
]
const FINAL_POSE = { rotateY: -6, rotateX: 3, rotateZ: 0, xPercent: 0, yPercent: 0, z: 30 }

const insetOf = (rect: ScreenRect, top: number) =>
  `inset(${top}% ${rect.right}% ${rect.bottom}% ${rect.left}% round ${rect.radiusX}% / ${rect.radiusY}%)`

export function PhoneStage({ frames, screen, title }: PhoneStageProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const deviceRef = useRef<HTMLDivElement>(null)
  const shadowRef = useRef<HTMLSpanElement>(null)
  const count = frames.length
  const ratio = frames[0].width / frames[0].height

  const build = useCallback(
    (timeline: gsap.core.Timeline) => {
      const device = deviceRef.current
      const sticky = stickyRef.current
      if (!device || !sticky) return
      const layers = gsap.utils.toArray<HTMLElement>('[data-layer]', device).slice(1)
      const sweep = device.querySelector<HTMLElement>('[data-sweep]')
      const hidden = insetOf(screen, 100 - screen.bottom)
      const shown = insetOf(screen, screen.top)
      gsap.set(device, POSES[0])
      gsap.set(layers, { clipPath: hidden })
      if (shadowRef.current) gsap.set(shadowRef.current, { xPercent: -10, scaleX: 0.8, opacity: 0.5 })
      layers.forEach((layer, index) => {
        const at = index + 1 - 0.3
        timeline.fromTo(layer, { clipPath: hidden }, { clipPath: shown, duration: 0.6, ease: 'power2.inOut' }, at)
        if (sweep) {
          timeline.fromTo(sweep, { top: '100%', autoAlpha: 0 }, { top: '-20%', duration: 0.6, ease: 'power2.inOut' }, at)
          timeline.to(sweep, { autoAlpha: 1, duration: 0.15 }, at)
          timeline.to(sweep, { autoAlpha: 0, duration: 0.2 }, at + 0.4)
        }
      })
      for (let index = 1; index < count; index += 1) {
        const pose = index === count - 1 ? FINAL_POSE : POSES[index % POSES.length]
        timeline.to(device, { ...pose, duration: 1, ease: 'sine.inOut' }, index - 0.5)
        if (shadowRef.current) {
          timeline.to(
            shadowRef.current,
            { xPercent: -pose.xPercent * 1.4, scaleX: 1 - Math.abs(pose.rotateY) / 90, opacity: 0.55 + pose.z / 600, duration: 1, ease: 'sine.inOut' },
            index - 0.5,
          )
        }
      }
      timeline.fromTo(sticky, { '--glow-shift': 0 }, { '--glow-shift': 1, duration: count }, 0)
    },
    [count, screen],
  )

  const { active, goTo } = useStageScroll(trackRef, stickyRef, { count, build })

  const style = {
    '--steps': count,
    '--ratio': ratio,
    '--screen-top': `${screen.top}%`,
    '--screen-right': `${screen.right}%`,
    '--screen-bottom': `${screen.bottom}%`,
    '--screen-left': `${screen.left}%`,
    '--screen-rx': `${screen.radiusX}%`,
    '--screen-ry': `${screen.radiusY}%`,
  } as CSSProperties

  return (
    <div ref={trackRef} className={styles.track} style={style}>
      <div ref={stickyRef} className={styles.sticky}>
        <figure className={styles.scene} data-hero="visual">
          <span className={styles.glow} aria-hidden="true" />
          <div ref={deviceRef} className={styles.device} role="img" aria-label={`${title}: ${frames[active].alt}`}>
            {frames.map((frame, index) => (
              <img
                key={frame.src}
                className={styles.layer}
                src={frame.src}
                width={frame.width}
                height={frame.height}
                alt=""
                data-layer={index}
                data-shown={index <= active || undefined}
                loading={index < 2 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : undefined}
                decoding="async"
                draggable={false}
              />
            ))}
            <span className={styles.glare} aria-hidden="true">
              <span className={styles.sweep} data-sweep />
            </span>
          </div>
          <span ref={shadowRef} className={styles.shadow} aria-hidden="true" />
        </figure>
        <StageSteps
          labels={frames.map((frame) => frame.caption ?? frame.alt)}
          active={active}
          label={`${title} screens`}
          onSelect={goTo}
        />
      </div>
    </div>
  )
}
