import { gsap } from 'gsap'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'

gsap.registerPlugin(MotionPathPlugin)

export interface SentParts {
  stage: HTMLElement
  envelope: HTMLElement
  envelopeBody: HTMLElement
  letter: HTMLElement
  flap: HTMLElement
  seal: HTMLElement
  sealRipple: HTMLElement
  trail: Element
  trailMask: Element
  globe: HTMLElement
  label: HTMLElement
  lines: HTMLElement[]
  text: HTMLElement
  rows: HTMLElement[]
  actions: HTMLElement[]
}

export const TRAIL_PATH = 'M50,50 C42,60 80,-5 145,-55'

export function buildEntrance(parts: SentParts, delay: number, onGlobe: () => void) {
  const size = parts.stage.offsetWidth
  const flight = `M0,0 C${-0.08 * size},${0.1 * size} ${0.3 * size},${-0.55 * size} ${0.95 * size},${-1.05 * size}`

  gsap.set(parts.label, { autoAlpha: 0, clipPath: 'inset(0% 100% 0% 0%)' })
  gsap.set(parts.lines, { yPercent: 110 })
  gsap.set(parts.text, { autoAlpha: 0, y: 18, filter: 'blur(10px)' })
  gsap.set(parts.rows, { autoAlpha: 0, y: 14 })
  gsap.set(parts.actions, { autoAlpha: 0, y: 24 })
  gsap.set(parts.envelope, { autoAlpha: 0, y: 40, scale: 0.85 })
  gsap.set(parts.letter, { yPercent: -95 })
  gsap.set(parts.flap, { rotationX: 180, zIndex: 1 })
  gsap.set(parts.seal, { autoAlpha: 0, scale: 2.4 })
  gsap.set(parts.sealRipple, { autoAlpha: 0 })
  gsap.set(parts.trail, { autoAlpha: 0 })
  gsap.set(parts.trailMask, { strokeDashoffset: 1 })
  gsap.set(parts.globe, { autoAlpha: 0, scale: 0.82 })

  return gsap
    .timeline({ paused: true, delay, defaults: { ease: 'power4.out' } })
    .to(parts.label, { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power3.out' }, 0.1)
    .to(parts.lines, { yPercent: 0, duration: 1.15, stagger: 0.1 }, 0.2)
    .to(parts.text, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out', clearProps: 'filter' }, 0.6)
    .to(parts.rows, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out' }, 0.8)
    .to(parts.actions, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', clearProps: 'transform' }, 1.1)
    .to(parts.envelope, { autoAlpha: 1, y: 0, scale: 1, duration: 0.75, ease: 'back.out(1.6)' }, 0.1)
    .to(parts.letter, { yPercent: 0, duration: 0.85, ease: 'power3.inOut' }, 0.45)
    .to(parts.flap, { rotationX: 0, duration: 0.55, ease: 'power2.inOut' }, 1.25)
    .set(parts.flap, { zIndex: 4 }, 1.52)
    .to(parts.seal, { autoAlpha: 1, scale: 1, duration: 0.32, ease: 'power4.in' }, 1.8)
    .addLabel('sealed', 2.12)
    .fromTo(
      parts.envelopeBody,
      { scaleX: 1.05, scaleY: 0.92 },
      { scaleX: 1, scaleY: 1, duration: 0.75, ease: 'elastic.out(1, 0.4)', immediateRender: false },
      'sealed',
    )
    .fromTo(parts.sealRipple, { autoAlpha: 0.85, scale: 0.8 }, { autoAlpha: 0, scale: 2.3, duration: 0.75, ease: 'power2.out', immediateRender: false }, 'sealed')
    .to(parts.envelope, { y: 14, rotation: -6, duration: 0.3, ease: 'power2.out' }, 2.55)
    .to(parts.envelope, { motionPath: { path: flight }, rotation: 18, scale: 0.28, duration: 1.05, ease: 'power2.in' }, 2.85)
    .to(parts.envelope, { autoAlpha: 0, duration: 0.3, ease: 'none' }, 3.6)
    .set(parts.trail, { autoAlpha: 1 }, 2.85)
    .to(parts.trailMask, { strokeDashoffset: 0, duration: 1.05, ease: 'power2.in' }, 2.85)
    .to(parts.globe, { autoAlpha: 1, scale: 1, duration: 1.5, ease: 'expo.out' }, 3.55)
    .call(onGlobe, [], 3.55)
    .to(parts.trail, { autoAlpha: 0, duration: 1.2, ease: 'power2.out' }, 4.1)
}
