import { gsap } from 'gsap'

/**
 * The 404 page's motion (NotFound.tsx), kept apart from the markup:
 * the entrance timeline and the interactive layer (the star, the numbers and
 * the grid following the pointer). Each returns its own clean-up.
 */

type Setter = (value: number) => void

/** Degrees per second: the star's idle turn, and while it's hovered. */
const IDLE_SPEED = 14
const HOVER_SPEED = 60
/** What a click adds (deg/s); it eases back to the idle or hover speed. */
const SPIN_KICK = 980

export interface NotFoundParts {
  root: HTMLElement
  grid: HTMLElement
  lines: HTMLElement[]
  glow: HTMLElement
  /** The two 4s: the outer element enters, the inner one follows the pointer. */
  digits: { outer: HTMLElement; inner: HTMLElement }[]
  star: {
    button: HTMLElement
    /** Enters (scale and turn in). */
    enter: HTMLElement
    /** Follows the pointer. */
    move: HTMLElement
    /** Turns continuously. */
    spin: HTMLElement
    /** Grows on hover, bounces on click. */
    pop: HTMLElement
  }
  label: HTMLElement
  words: HTMLElement[]
  text: HTMLElement
  buttons: HTMLElement[]
}

/**
 * The entrance: the grid draws in, the first 4 slides in from the left, the
 * star spins up out of nothing, the second 4 comes in from the right, the
 * three close up into place, then the label, the heading (word by word out
 * of masks), the line of text and the two buttons. Hidden states are set at
 * once (so nothing flashes); the timeline waits for `play`.
 */
export function buildEntrance(parts: NotFoundParts) {
  const [left, right] = parts.digits
  gsap.set(parts.lines, { scaleY: 0 })
  gsap.set(parts.glow, { autoAlpha: 0 })
  gsap.set(left.outer, { xPercent: -160, autoAlpha: 0 })
  gsap.set(right.outer, { xPercent: 160, autoAlpha: 0 })
  gsap.set(parts.star.enter, { scale: 0, rotation: -220 })
  gsap.set(parts.label, { autoAlpha: 0, clipPath: 'inset(0% 100% 0% 0%)' })
  gsap.set(parts.words, { yPercent: 110 })
  gsap.set(parts.text, { autoAlpha: 0, y: 18, filter: 'blur(10px)' })
  gsap.set(parts.buttons, { autoAlpha: 0, y: 26 })

  return gsap
    .timeline({ paused: true, defaults: { ease: 'power4.out' } })
    .to(parts.lines, { scaleY: 1, duration: 1.3, ease: 'expo.inOut', stagger: { each: 0.06, from: 'center' } }, 0)
    .to(parts.glow, { autoAlpha: 1, duration: 1.2, ease: 'power2.out' }, 0.4)
    // 4 … ✳ … 4, first a little apart.
    .to(left.outer, { xPercent: -14, autoAlpha: 1, duration: 1.1 }, 0.25)
    .to(parts.star.enter, { scale: 1, rotation: 0, duration: 1.3, ease: 'back.out(1.6)' }, 0.5)
    .to(right.outer, { xPercent: 14, autoAlpha: 1, duration: 1.1 }, 0.7)
    // … then closing up into the final composition.
    .to([left.outer, right.outer], { xPercent: 0, duration: 0.9, ease: 'expo.inOut' }, 1.45)
    .to(parts.label, { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power3.out' }, 1.75)
    .to(parts.words, { yPercent: 0, duration: 1.1, stagger: 0.06 }, 1.9)
    .to(parts.text, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1, ease: 'power3.out', clearProps: 'filter' }, 2.25)
    .to(parts.buttons, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', clearProps: 'transform' }, 2.45)
}

/**
 * The interactive layer, with motion allowed:
 * - the star turns all the time, faster while hovered; a click (or Enter /
 *   Space, or a tap) kicks it into a fast spin that eases back, with an
 *   elastic bounce, as often as you like (the speed carries on smoothly,
 *   never restarting);
 * - with a mouse, the star, the numbers (in opposite directions, tilting)
 *   and the grid drift a little after the pointer, and a soft light on the
 *   grid follows it.
 */
export function startInteraction(parts: NotFoundParts) {
  const { star } = parts
  const setRotation = gsap.quickSetter(star.spin, 'rotation', 'deg') as Setter
  let angle = 0
  let speed = IDLE_SPEED
  let hovered = false

  // The turn: the speed eases towards its target every frame (frame-rate independent).
  const tick = (_time: number, deltaMs: number) => {
    const dt = Math.min(deltaMs, 64) / 1000
    const target = hovered ? HOVER_SPEED : IDLE_SPEED
    speed = target + (speed - target) * Math.exp(-dt * 2.4)
    angle = (angle + speed * dt) % 360
    setRotation(angle)
  }
  gsap.ticker.add(tick)

  const pop = (scale: number, duration = 0.7, ease = 'elastic.out(1, 0.45)') =>
    gsap.to(star.pop, { scale, duration, ease, overwrite: 'auto' })
  const onEnter = () => {
    hovered = true
    pop(1.1)
  }
  const onLeave = () => {
    hovered = false
    pop(1, 0.9, 'elastic.out(1, 0.5)')
  }
  const onClick = () => {
    speed += SPIN_KICK
    gsap.fromTo(
      star.pop,
      { scale: 0.82 },
      { scale: hovered ? 1.1 : 1, duration: 1.1, ease: 'elastic.out(1.1, 0.35)', overwrite: 'auto' },
    )
  }
  const onPointerEnter = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') onEnter()
  }
  const onPointerLeave = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') onLeave()
  }
  star.button.addEventListener('pointerenter', onPointerEnter)
  star.button.addEventListener('pointerleave', onPointerLeave)
  star.button.addEventListener('click', onClick)

  // Following the pointer: everything eases towards where it should be.
  const follow = (element: HTMLElement, property: string, duration = 1.1) =>
    gsap.quickTo(element, property, { duration, ease: 'power3.out' }) as Setter
  const starX = follow(star.move, 'x')
  const starY = follow(star.move, 'y')
  const digits = parts.digits.map(({ inner }) => ({
    x: follow(inner, 'x', 1.3),
    y: follow(inner, 'y', 1.3),
    rotateY: follow(inner, 'rotationY', 1.3),
    rotateX: follow(inner, 'rotationX', 1.3),
  }))
  const gridX = follow(parts.grid, 'x', 1.6)
  const gridY = follow(parts.grid, 'y', 1.6)
  gsap.set(
    parts.digits.map(({ inner }) => inner),
    { transformPerspective: 700 },
  )
  // The light's position over the grid, as CSS variables on it.
  const light = { x: 50, y: 40 }
  const moveLight = (x: number, y: number) =>
    gsap.to(light, {
      x,
      y,
      duration: 0.9,
      ease: 'power3.out',
      overwrite: true,
      onUpdate: () => {
        parts.grid.style.setProperty('--light-x', `${light.x}%`)
        parts.grid.style.setProperty('--light-y', `${light.y}%`)
      },
    })

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    // −0.5 … 0.5 across the window.
    const px = event.clientX / window.innerWidth - 0.5
    const py = event.clientY / window.innerHeight - 0.5
    starX(px * 22)
    starY(py * 16)
    // Opposite ways, so the composition seems to turn around the star.
    const [left, right] = digits
    left.x(px * 16)
    left.y(py * 10)
    left.rotateY(px * 16)
    left.rotateX(-py * 10)
    right.x(-px * 16)
    right.y(-py * 10)
    right.rotateY(px * 16)
    right.rotateX(-py * 10)
    gridX(px * -12)
    gridY(py * -8)
    const box = parts.grid.getBoundingClientRect()
    moveLight(((event.clientX - box.left) / box.width) * 100, ((event.clientY - box.top) / box.height) * 100)
  }
  window.addEventListener('pointermove', onMove, { passive: true })

  return () => {
    gsap.ticker.remove(tick)
    window.removeEventListener('pointermove', onMove)
    star.button.removeEventListener('pointerenter', onPointerEnter)
    star.button.removeEventListener('pointerleave', onPointerLeave)
    star.button.removeEventListener('click', onClick)
    gsap.killTweensOf([light, star.pop, star.move, parts.grid, ...parts.digits.map(({ inner }) => inner)])
  }
}

/** Reduced motion: no turning or drifting; a click turns the star a sixteenth (half a spoke), at once. */
export function startStillInteraction(parts: NotFoundParts) {
  let steps = 0
  const onClick = () => {
    steps += 1
    gsap.set(parts.star.spin, { rotation: steps * 22.5 })
  }
  parts.star.button.addEventListener('click', onClick)
  return () => parts.star.button.removeEventListener('click', onClick)
}
