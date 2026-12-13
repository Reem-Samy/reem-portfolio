import type { StageMotion } from '../../../../data/showcase/types'

export interface DevicePose {
  rotateX: number
  rotateY: number
  rotateZ: number
  xPercent: number
  yPercent: number
  z: number
}

export type ScreenTransition = 'curtain' | 'pop' | 'rise' | 'scan' | 'iris'

export interface DeviceEntry {
  rig: gsap.TweenVars
  lid?: number
  power?: boolean
  ease: string
}

export interface DeviceMotionPreset {
  transition: ScreenTransition
  pose: (index: number, count: number) => DevicePose
  rest: DevicePose
  ease: string
  entry: DeviceEntry
  glow: [string, string]
}

const pose = (rotateX: number, rotateY: number, rotateZ = 0, xPercent = 0, yPercent = 0, z = 0): DevicePose => ({
  rotateX,
  rotateY,
  rotateZ,
  xPercent,
  yPercent,
  z,
})

const cycle = (poses: DevicePose[], final: DevicePose) => (index: number, count: number) =>
  index === count - 1 && count > 1 ? final : poses[index % poses.length]

const progress = (index: number, count: number) => (count > 1 ? index / (count - 1) : 0)

export const DEVICE_MOTION: Record<StageMotion, DeviceMotionPreset> = {
  gallery: {
    transition: 'curtain',
    pose: cycle(
      [pose(-14, -24, 0, 5, 0, -40), pose(-10, 17, 0, -4, 0, 10), pose(-17, -11, 0, 3, 0, 40), pose(-9, 21, 0, -5, 0, -20)],
      pose(-12, -3, 0, 0, 0, 30),
    ),
    rest: pose(-12, -14),
    ease: 'sine.inOut',
    entry: { rig: { yPercent: 16, scale: 0.86 }, lid: -86, ease: 'power2.out' },
    glow: ['rgb(185 149 108 / 34%)', 'rgb(255 100 28 / 14%)'],
  },
  playful: {
    transition: 'pop',
    pose: cycle(
      [pose(-15, -20, -3.5, 4, -2, 0), pose(-11, 18, 3.5, -4, 2, 30), pose(-18, -9, -2, 2, -3, 60), pose(-10, 23, 4, -5, 1, -10)],
      pose(-13, 0, 0, 0, 0, 40),
    ),
    rest: pose(-13, -12, -2),
    ease: 'back.inOut(1.6)',
    entry: { rig: { yPercent: 34, rotateZ: -9, scale: 0.78 }, lid: -92, ease: 'back.out(1.5)' },
    glow: ['rgb(255 170 60 / 30%)', 'rgb(255 100 28 / 18%)'],
  },
  orbit: {
    transition: 'rise',
    pose: (index, count) => {
      const t = progress(index, count)
      return pose(-20 + t * 10, -30 + t * 58, 0, 5 - t * 10, 0, Math.sin(t * Math.PI) * 50)
    },
    rest: pose(-16, -16),
    ease: 'none',
    entry: { rig: { rotateX: -46, yPercent: 10, scale: 0.9 }, lid: -24, ease: 'power3.out' },
    glow: ['rgb(130 170 255 / 26%)', 'rgb(255 100 28 / 12%)'],
  },
  scan: {
    transition: 'scan',
    pose: (index, count) => {
      const t = progress(index, count)
      const side = index % 2 === 0 ? -1 : 1
      return pose(-6 - t * 9, side * (22 - t * 14), side * -1.2, side * -4 * (1 - t), 0, -120 + t * 170)
    },
    rest: pose(-10, 14),
    ease: 'power2.inOut',
    entry: { rig: { yPercent: 12, scale: 0.92 }, lid: -86, power: true, ease: 'power2.inOut' },
    glow: ['rgb(56 120 255 / 32%)', 'rgb(255 100 28 / 14%)'],
  },
  arcade: {
    transition: 'iris',
    pose: cycle(
      [pose(16, -20, -6, 3, 0, -40), pose(10, 18, 5, -3, -2, 20), pose(20, -10, -3, 2, 2, 60), pose(8, 24, 7, -4, 0, -20)],
      pose(12, 0, 0, 0, 0, 40),
    ),
    rest: pose(12, -12, -3),
    ease: 'power3.inOut',
    entry: { rig: { rotateZ: -90, yPercent: 18, scale: 0.72 }, ease: 'power3.inOut' },
    glow: ['rgb(214 170 70 / 30%)', 'rgb(52 96 210 / 26%)'],
  },
}

export const LAYER_STATES: Record<ScreenTransition, { hidden: gsap.TweenVars; shown: gsap.TweenVars }> = {
  curtain: { hidden: { clipPath: 'inset(0% 100% 0% 0%)' }, shown: { clipPath: 'inset(0% 0% 0% 0%)' } },
  rise: { hidden: { clipPath: 'inset(100% 0% 0% 0%)' }, shown: { clipPath: 'inset(0% 0% 0% 0%)' } },
  scan: { hidden: { clipPath: 'inset(0% 0% 100% 0%)' }, shown: { clipPath: 'inset(0% 0% 0% 0%)' } },
  pop: { hidden: { autoAlpha: 0, scale: 1.14 }, shown: { autoAlpha: 1, scale: 1 } },
  iris: { hidden: { clipPath: 'circle(0% at 50% 50%)' }, shown: { clipPath: 'circle(75% at 50% 50%)' } },
}

export const EFFECT_PATHS: Record<ScreenTransition, { from: gsap.TweenVars; to: gsap.TweenVars }> = {
  curtain: { from: { xPercent: -100, left: '0%' }, to: { xPercent: 0, left: '100%' } },
  rise: { from: { yPercent: 0, top: '100%' }, to: { yPercent: -100, top: '0%' } },
  scan: { from: { yPercent: -100, top: '0%' }, to: { yPercent: 0, top: '100%' } },
  pop: { from: { scale: 0.4 }, to: { scale: 1.5 } },
  iris: { from: { scale: 0 }, to: { scale: 1.7 } },
}
