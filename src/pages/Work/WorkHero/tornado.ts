import { gsap } from 'gsap'

const STEP = 40
const SPIN = 0.25
const SCROLL_TURN = 1 / 140
const ENTRANCE_LEAD = -4.5
const END_FADE = 1.5
const ENTRANCE_DOLLY = 0.9
const SCROLL_DOLLY = 1.1
const NEAR_FADE_END = 0.12
const NEAR_FADE_START = 0.55

export interface TornadoOptions {
  root: HTMLElement
  list: HTMLElement
  title: HTMLElement
  items: HTMLElement[]
  reduceMotion: boolean
}

export interface Tornado {
  enter: () => gsap.core.Timeline | null
  destroy: () => void
}

const toRadians = Math.PI / 180

export function createTornado({ root, list, title, items, reduceMotion }: TornadoOptions): Tornado {
  const count = items.length
  const shades = items.map((item) => item.querySelector<HTMLElement>('[data-shade]'))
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
    const scale = (perspective + radius) / perspective
    title.style.transform = `translate(-50%, -50%) translateZ(${-radius}px) scale(${scale})`
  }

  const render = () => {
    const scroll = reduceMotion ? 0 : Math.min(window.scrollY, height * 1.5)
    const phase = seconds * SPIN + state.lead + scroll * SCROLL_TURN
    const away = height > 0 ? Math.min(scroll / height, 1) : 0
    const dolly = (state.dolly + away * away * SCROLL_DOLLY) * perspective
    const fadeStart = perspective * (1 - NEAR_FADE_START)
    const fadeEnd = perspective * (1 - NEAR_FADE_END)
    for (let index = 0; index < count; index += 1) {
      const u = ((((index + phase + count / 2) % count) + count) % count) - count / 2
      const angle = u * STEP + 180
      const cos = Math.cos(angle * toRadians)
      const x = Math.sin(angle * toRadians) * radius
      const z = (cos - 1) * radius + dolly
      const near = z <= fadeStart ? 1 : Math.max(0, (fadeEnd - z) / (fadeEnd - fadeStart))
      const item = items[index]
      item.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${(u * gap).toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${angle.toFixed(2)}deg)`
      item.style.opacity = (Math.min(1, (count / 2 - Math.abs(u)) / END_FADE) * near * state.alpha).toFixed(3)
      item.style.visibility = near === 0 ? 'hidden' : ''
      const shade = shades[index]
      if (shade) shade.style.opacity = ((1 - cos) * 0.41).toFixed(3)
    }
  }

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
