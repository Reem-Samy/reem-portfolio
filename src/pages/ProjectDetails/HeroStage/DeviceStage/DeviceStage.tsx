import { gsap } from 'gsap'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, type CSSProperties } from 'react'
import type { StageDevice, StageMotion, StageScreen } from '../../../../data/showcase/types'
import { StageSteps } from '../StageSteps/StageSteps'
import { STAGE_SCROLL_QUERY, useStageScroll } from '../useStageScroll'
import { DEVICE_MOTION, EFFECT_PATHS, LAYER_STATES } from './deviceMotion'
import { Handset } from './Handset/Handset'
import { Laptop } from './Laptop/Laptop'
import styles from './DeviceStage.module.css'

interface DeviceStageProps {
  device: StageDevice
  ratio: number
  screens: StageScreen[]
  motion: StageMotion
  title: string
}

const LID_OPEN = 10
const MOTION_QUERY = '(prefers-reduced-motion: no-preference)'
const STATIC_QUERY = `not all and ${STAGE_SCROLL_QUERY}`
const COMPACT_MOTION_QUERY = '(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)'
const POINTER_QUERY = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

const settled = (vars: gsap.TweenVars): gsap.TweenVars =>
  Object.fromEntries(Object.keys(vars).map((key) => [key, key === 'scale' ? 1 : 0]))

const stickyTop = (element: HTMLElement) => parseFloat(getComputedStyle(element).top) || 0

const fitFor = (device: StageDevice, ratio: number) =>
  device === 'laptop' ? 1 / (0.96 / ratio + 0.3) : ratio > 1 ? ratio * 0.9 : ratio * 0.95

export function DeviceStage({ device, ratio, screens, motion, title }: DeviceStageProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<HTMLElement>(null)
  const rigRef = useRef<HTMLDivElement>(null)
  const tiltRef = useRef<HTMLDivElement>(null)
  const deviceRef = useRef<HTMLDivElement>(null)
  const preset = DEVICE_MOTION[motion]
  const count = screens.length
  const travels = useMemo(
    () => screens.map(({ image }) => Math.max(0, 1 - image.width / image.height / ratio)),
    [screens, ratio],
  )

  const build = useCallback(
    (timeline: gsap.core.Timeline) => {
      const body = deviceRef.current
      const sticky = stickyRef.current
      if (!body || !sticky) return
      const layers = gsap.utils.toArray<HTMLElement>('[data-layer]', body)
      const effect = body.querySelector<HTMLElement>('[data-effect]')
      const states = LAYER_STATES[preset.transition]
      const path = EFFECT_PATHS[preset.transition]
      gsap.set(body, preset.pose(0, count))
      layers.slice(1).forEach((layer, offset) => {
        const at = offset + 0.7
        timeline.fromTo(layer, states.hidden, { ...states.shown, duration: 0.6, ease: 'power2.inOut' }, at)
        if (effect) {
          timeline.fromTo(effect, path.from, { ...path.to, duration: 0.6, ease: 'power2.inOut' }, at)
          timeline.fromTo(effect, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.14 }, at)
          timeline.to(effect, { autoAlpha: 0, duration: 0.2 }, at + 0.4)
        }
      })
      travels.forEach((travel, index) => {
        const image = layers[index]?.querySelector('img')
        if (!travel || !image) return
        const start = index === 0 ? 0.12 : index + 0.3
        const end = index === count - 1 ? count - 0.08 : index + 0.92
        timeline.fromTo(image, { yPercent: 0 }, { yPercent: -travel * 100, duration: end - start, ease: 'sine.inOut' }, start)
      })
      for (let index = 1; index < count; index += 1) {
        timeline.to(body, { ...preset.pose(index, count), duration: 1, ease: preset.ease }, index - 0.5)
      }
      timeline.fromTo(sticky, { '--glow-shift': 0 }, { '--glow-shift': 1, duration: count }, 0)
    },
    [count, preset, travels],
  )

  const { active, goTo } = useStageScroll(trackRef, stickyRef, { count, build })

  useLayoutEffect(() => {
    const track = trackRef.current
    const sticky = stickyRef.current
    const rig = rigRef.current
    const body = deviceRef.current
    if (!track || !sticky || !rig || !body) return
    const lid = body.querySelector<HTMLElement>('[data-part="lid"]')
    const power = body.querySelector<HTMLElement>('[data-part="power"]')
    const { entry } = preset
    const mm = gsap.matchMedia()
    mm.add(STATIC_QUERY, () => {
      gsap.set(body, preset.rest)
    })
    mm.add({ motion: MOTION_QUERY, pinned: STAGE_SCROLL_QUERY }, (context) => {
      if (!context.conditions?.motion) return
      const pinned = Boolean(context.conditions.pinned)
      const timeline = gsap.timeline({
        defaults: { ease: entry.ease },
        scrollTrigger: {
          trigger: track,
          start: 'top bottom',
          end: () => `top ${pinned ? stickyTop(sticky) : window.innerHeight * 0.22}px`,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      })
      timeline.fromTo(rig, entry.rig, { ...settled(entry.rig), duration: 1 }, 0)
      if (lid && entry.lid !== undefined) {
        timeline.fromTo(lid, { rotateX: entry.lid }, { rotateX: LID_OPEN, duration: 0.8 }, 0.2)
      }
      if (power && entry.power) {
        timeline.fromTo(power, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.35, ease: 'power1.in' }, 0.45)
      }
    })
    return () => mm.revert()
  }, [preset])

  useEffect(() => {
    const body = deviceRef.current
    if (!body || !window.matchMedia(COMPACT_MOTION_QUERY).matches) return
    const target = preset.pose(active, count)
    const pose = gsap.to(body, {
      rotateX: target.rotateX * 0.6,
      rotateY: target.rotateY * 0.6,
      rotateZ: target.rotateZ * 0.6,
      xPercent: 0,
      yPercent: 0,
      z: 0,
      duration: 1.1,
      ease: 'power3.out',
    })
    const image = body.querySelectorAll<HTMLElement>('[data-layer]')[active]?.querySelector('img')
    const travel = travels[active]
    const scroll =
      image && travel > 0.01
        ? gsap.fromTo(
            image,
            { yPercent: 0 },
            {
              yPercent: -travel * 100,
              duration: 2 + travel * 7,
              ease: 'sine.inOut',
              yoyo: true,
              repeat: -1,
              repeatDelay: 1.4,
              delay: 0.9,
            },
          )
        : null
    return () => {
      pose.kill()
      scroll?.kill()
    }
  }, [active, count, preset, travels])

  useEffect(() => {
    const scene = sceneRef.current
    const tilt = tiltRef.current
    if (!scene || !tilt || !window.matchMedia(POINTER_QUERY).matches) return
    const tiltTo = (rotateX: number, rotateY: number) =>
      gsap.to(tilt, { rotateX, rotateY, duration: 0.9, ease: 'power3.out', overwrite: 'auto' })
    const move = (event: PointerEvent) => {
      const bounds = scene.getBoundingClientRect()
      tiltTo(((event.clientY - bounds.top) / bounds.height - 0.5) * -5, ((event.clientX - bounds.left) / bounds.width - 0.5) * 7)
    }
    const leave = () => {
      tiltTo(0, 0)
    }
    scene.addEventListener('pointermove', move)
    scene.addEventListener('pointerleave', leave)
    return () => {
      scene.removeEventListener('pointermove', move)
      scene.removeEventListener('pointerleave', leave)
      gsap.killTweensOf(tilt)
    }
  }, [])

  const style = {
    '--steps': count,
    '--ratio': ratio,
    '--fit': fitFor(device, ratio),
    '--glow-a': preset.glow[0],
    '--glow-b': preset.glow[1],
  } as CSSProperties

  const screen = (
    <div className={styles.screen} data-transition={preset.transition}>
      {screens.map(({ image, fill }, index) => (
        <div
          key={image.src}
          className={styles.layer}
          data-layer={index}
          data-shown={index <= active || undefined}
          style={fill ? ({ '--fill': fill } as CSSProperties) : undefined}
        >
          <img
            src={image.src}
            srcSet={image.srcSet}
            sizes={image.srcSet ? '(min-width: 1024px) 64vw, 100vw' : undefined}
            width={image.width}
            height={image.height}
            alt=""
            loading={index < 2 ? 'eager' : 'lazy'}
            fetchPriority={index === 0 ? 'high' : undefined}
            decoding="async"
            draggable={false}
          />
        </div>
      ))}
      <span className={styles.effect} data-effect aria-hidden="true" />
      <span className={styles.glare} aria-hidden="true" />
      <span className={styles.power} data-part="power" aria-hidden="true" />
    </div>
  )

  return (
    <div ref={trackRef} className={styles.track} style={style} data-device={device}>
      <div ref={stickyRef} className={styles.sticky}>
        <figure ref={sceneRef} className={styles.scene} data-hero="visual">
          <span className={styles.glow} aria-hidden="true" />
          <div ref={rigRef} className={styles.rig}>
            <div ref={tiltRef} className={styles.tilt}>
              <div
                ref={deviceRef}
                className={styles.device}
                role="img"
                aria-label={`${title} on a ${device}: ${screens[active].image.alt}`}
              >
                {device === 'laptop' ? <Laptop>{screen}</Laptop> : <Handset landscape={ratio > 1}>{screen}</Handset>}
              </div>
            </div>
          </div>
          {device === 'phone' && <span className={styles.shadow} aria-hidden="true" />}
        </figure>
        <StageSteps
          labels={screens.map(({ label }) => label)}
          active={active}
          label={`${title} screens`}
          onSelect={goTo}
        />
      </div>
    </div>
  )
}
