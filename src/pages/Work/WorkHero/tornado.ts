import { gsap } from 'gsap'

/**
 * The Work hero's "tornado" (reference: weflash.studio/projekte): project
 * screens on a vertical helix around the heading, turning slowly and
 * screwing downwards; scrolling turns it further (and back again).
 *
 * Geometry, per item at helix position `u` (items are spaced one unit apart
 * and wrap around, so the helix is endless):
 *   angle a = u × 40° + 180°           (nine screens per turn; u = 0 is at the back)
 *   x = sin(a) × r,  y = u × gap,  z = (cos(a) − 1) × r,  rotateY(a)
 * The heading sits on the helix's axis (z = −r), scaled back up so it reads
 * at its normal size: screens at the front pass in front of it, those at the
 * back behind it. Screens dim as they turn away (a shade layer, which is
 * cheaper to animate than a CSS filter) and fade out at the helix's ends.
 *
 * A camera dolly moves the whole helix towards the viewer (the heading
 * stays put): the entrance starts with the camera inside the helix and pulls
 * back out, and scrolling the hero away flies the camera back in, so the
 * screens spread out and pass by. Screens fade as they near the camera, so
 * none ever crosses it.
 *
 * Proportions follow the reference: radius min(52% width, 110% height),
 * perspective max(900px, 90% width), a 6.89vh rise per screen and screens
 * min(40vh, 25% width) wide; on narrow screens a 66%-width radius, a 6.22vh
 * rise and 44%-width screens.
 */

/** Degrees between neighbouring screens. */
const STEP = 40
/** Idle turning speed, in screens per second (10° a second). */
const SPIN = 0.25
/** Extra turn per pixel scrolled, in screens. */
const SCROLL_TURN = 1 / 140
/** How far (in screens) the entrance winds in from. */
const ENTRANCE_LEAD = -4.5
/** Width of the fade at each end of the helix, in screens. */
const END_FADE = 1.5
/** Where the entrance's camera starts, as a share of the perspective distance. */
const ENTRANCE_DOLLY = 0.9
/** How far the camera flies in as the hero scrolls away, as a share of the perspective distance. */
const SCROLL_DOLLY = 1.1
/** Screens fade out between these distances from the camera (shares of the perspective distance). */
const NEAR_FADE_END = 0.12
const NEAR_FADE_START = 0.55

export interface TornadoOptions {
  /** The hero: its size drives the geometry. */
  root: HTMLElement
  /** The 3D stage holding the screens and the heading (gets the perspective). */
  list: HTMLElement
  /** The heading block, placed on the helix's axis. */
  title: HTMLElement
  /** The screens, in helix order. Each has a `[data-shade]` child. */
  items: HTMLElement[]
  reduceMotion: boolean
}

export interface Tornado {
  /** Winds the screens in as the camera pulls back (call once, when the page is revealed). */
  enter: () => gsap.core.Timeline | null
  destroy: () => void
}

const toRadians = Math.PI / 180

export function createTornado({ root, list, title, items, reduceMotion }: TornadoOptions): Tornado {
  const count = items.length
  const shades = items.map((item) => item.querySelector<HTMLElement>('[data-shade]'))
  // lead: how far the entrance still has to wind in; alpha: the screens' entrance fade;
  // dolly: the entrance's camera offset (a share of the perspective distance).
  const state = {
    lead: reduceMotion ? 0 : ENTRANCE_LEAD,
    alpha: reduceMotion ? 1 : 0,
    dolly: reduceMotion ? 0 : ENTRANCE_DOLLY,
  }
  let seconds = 0
  let radius = 0
  let gap = 0
  let height = 0
  let perspective = 0

  const measure = () => {
    const width = root.clientWidth
    height = root.clientHeight
    const narrow = width < 768
    radius = narrow ? width * 0.66 : Math.min(width * 0.52, height * 1.1)
    gap = height * (narrow ? 0.0622 : 0.0689)
    perspective = Math.max(900, width * 0.9)
    const screenWidth = narrow ? width * 0.44 : Math.min(height * 0.4, width * 0.25)
    list.style.perspective = `${perspective}px`
    root.style.setProperty('--tornado-w', `${screenWidth}px`)
    // On the axis, pushed back by the radius, then scaled so it reads at its normal size.
    const scale = (perspective + radius) / perspective
    title.style.transform = `translate(-50%, -50%) translateZ(${-radius}px) scale(${scale})`
  }

  const render = () => {
    const scroll = reduceMotion ? 0 : Math.min(window.scrollY, height * 1.5)
    const phase = seconds * SPIN + state.lead + scroll * SCROLL_TURN
    // Camera offset: the entrance's pull-back plus the fly-in as the hero scrolls away.
    const away = height > 0 ? Math.min(scroll / height, 1) : 0
    const dolly = (state.dolly + away * away * SCROLL_DOLLY) * perspective
    const fadeStart = perspective * (1 - NEAR_FADE_START)
    const fadeEnd = perspective * (1 - NEAR_FADE_END)
    for (let index = 0; index < count; index += 1) {
      // Position along the helix, wrapped into [−count/2, count/2).
      const u = ((((index + phase + count / 2) % count) + count) % count) - count / 2
      const angle = u * STEP + 180
      const cos = Math.cos(angle * toRadians)
      const x = Math.sin(angle * toRadians) * radius
      const z = (cos - 1) * radius + dolly
      const near = z <= fadeStart ? 1 : Math.max(0, (fadeEnd - z) / (fadeEnd - fadeStart))
      const item = items[index]
      item.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${(u * gap).toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${angle.toFixed(2)}deg)`
      item.style.opacity = (Math.min(1, (count / 2 - Math.abs(u)) / END_FADE) * near * state.alpha).toFixed(3)
      // Screens fully faded near the camera are hidden, so they skip painting.
      item.style.visibility = near === 0 ? 'hidden' : ''
      // Up to 82% darker at the back, as the reference's brightness(1 − (1 − cos a) × 0.41).
      const shade = shades[index]
      if (shade) shade.style.opacity = ((1 - cos) * 0.41).toFixed(3)
    }
  }

  // Only turns while the hero can be seen (the grid covers it once scrolled past).
  const tick = (_time: number, deltaMs: number) => {
    if (window.scrollY > height * 1.1) return
    seconds += Math.min(deltaMs, 100) / 1000
    render()
  }

  const resizeObserver = new ResizeObserver(() => {
    measure()
    render()
  })
  resizeObserver.observe(root)
  measure()
  render()
  if (!reduceMotion) gsap.ticker.add(tick)

  return {
    enter: () => {
      if (reduceMotion) return null
      return gsap
        .timeline()
        .to(state, { lead: 0, duration: 2.6, ease: 'expo.out' }, 0)
        .to(state, { dolly: 0, duration: 3, ease: 'power3.out' }, 0)
        .to(state, { alpha: 1, duration: 1.1, ease: 'power2.out' }, 0)
    },
    destroy: () => {
      gsap.ticker.remove(tick)
      gsap.killTweensOf(state)
      resizeObserver.disconnect()
    },
  }
}
