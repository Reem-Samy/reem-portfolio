import { gsap } from 'gsap'
import type Matter from 'matter-js'

/**
 * Physics for the Home "About Me" discs (Matter.js, loaded lazily).
 *
 * World coordinates are CSS px inside the stage element (its padding box).
 * The stage holds the oversized heading: every heading word becomes an
 * invisible static body the size of its capital letters, so the discs land
 * on the type, roll off its edges and stack beside the shorter lines. The
 * stage's edges are walls, floor and ceiling, so the discs never leave the
 * section (and never cover the text above or below it).
 *
 * - `drop()` starts the entrance: the discs fall in one after another from
 *   the top of the stage.
 * - Mouse: moving near the discs nudges them along the pointer's movement;
 *   a disc can be grabbed, dragged and thrown (it keeps its momentum).
 * - Touch: a drag that starts on a disc moves it; any other swipe scrolls
 *   the page as usual.
 * - The simulation runs on GSAP's ticker with a fixed 60 Hz step (the same
 *   frame loop as Lenis and ScrollTrigger) and only while the stage is on
 *   screen. Resizes re-measure the type and re-size the discs in place.
 * - Reduced motion: the same simulation is run ahead instantly and the
 *   settled arrangement is shown, without motion or interaction.
 */

type MatterModule = typeof Matter
type Body = Matter.Body

export interface AboutPhysicsOptions {
  /** Positioned element that bounds the world (its padding box). */
  stage: HTMLElement
  /** Every disc element, in drop order; the first `count` are used (see `discCount`). */
  discs: HTMLElement[]
  /** The heading's word elements (inline), used as obstacles. */
  words: HTMLElement[]
  /** Show the settled result without motion or interaction. */
  reduceMotion: boolean
}

export interface AboutPhysics {
  /** Starts the entrance (discs fall in). Safe to call more than once. */
  drop(): void
  /** Stops the simulation and removes every listener. */
  destroy(): void
}

/** Fixed simulation step (ms): Matter's 60 Hz baseline. */
const STEP = 1000 / 60
/** Most steps per frame, so a long frame never spirals into catch-up. */
const MAX_STEPS = 4
/** Time between two discs entering (ms of simulation time). */
const DROP_INTERVAL = 85
/** Thickness of the walls, floor and ceiling (px): fast throws can't tunnel through. */
const WALL = 400
/** Highest release speed for a thrown disc (px per step). */
const MAX_THROW = 38
/** Steps run ahead for the reduced-motion arrangement. */
const SETTLE_STEPS = 720

/** Discs per layout (desktop / tablet / mobile), before the free-space cap. */
export const discCount = (width: number) => (width >= 1200 ? 18 : width >= 768 ? 12 : 8)
/** Share of the stage's free area the discs may take, so they always have room to settle. */
const FILL_LIMIT = 0.42

const DISC_OPTIONS: Matter.IChamferableBodyDefinition = {
  restitution: 0.32,
  // Low friction: discs roll off one another and spread out instead of heaping up.
  friction: 0.03,
  frictionStatic: 0.08,
  frictionAir: 0.012,
  density: 0.0016,
  slop: 0.02,
}
const STATIC_OPTIONS: Matter.IChamferableBodyDefinition = {
  isStatic: true,
  restitution: 0.2,
  friction: 0.1,
}

/** An element's layout box relative to an ancestor (offsets ignore transforms, e.g. a reveal in progress). */
function boxWithin(element: HTMLElement, ancestor: HTMLElement) {
  let left = 0
  let top = 0
  let node: HTMLElement | null = element
  while (node && node !== ancestor) {
    left += node.offsetLeft
    top += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  if (node !== ancestor) {
    // The ancestor isn't in the offset chain: fall back to on-screen boxes.
    const a = ancestor.getBoundingClientRect()
    const e = element.getBoundingClientRect()
    return { left: e.left - a.left, top: e.top - a.top, width: e.width, height: e.height }
  }
  return { left, top, width: element.offsetWidth, height: element.offsetHeight }
}

/**
 * Where the capital letters sit inside an inline word box: the cap top and the
 * baseline, as offsets from the box's top (from the font's own metrics).
 */
function capMetrics(word: HTMLElement) {
  const style = getComputedStyle(word)
  const size = parseFloat(style.fontSize)
  const context = document.createElement('canvas').getContext('2d')
  if (context) {
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    const metrics = context.measureText('H')
    const ascent = metrics.fontBoundingBoxAscent
    const cap = metrics.actualBoundingBoxAscent
    if (ascent > 0 && cap > 0) return { capTop: ascent - cap, baseline: ascent }
  }
  // Fallback: typical grotesque proportions.
  return { capTop: size * 0.26, baseline: size * 0.96 }
}

export function createAboutPhysics(M: MatterModule, options: AboutPhysicsOptions): AboutPhysics {
  const { stage, discs, words, reduceMotion } = options
  const { Bodies, Body, Composite, Constraint, Engine, Query } = M

  const engine = Engine.create({ gravity: { x: 0, y: 1, scale: 0.001 } })
  engine.positionIterations = 8
  engine.velocityIterations = 6
  const world = engine.world

  let statics: Body[] = []
  /** Live discs: the body and its element. */
  const live: { body: Body; element: HTMLElement }[] = []
  /** Elements still waiting to drop in. */
  let queue: HTMLElement[] = []
  let width = 0
  let height = 0
  let radius = 0
  let target = 0
  /** Where the first line of type ends (px): the open column past it lets discs fall beside the lines. */
  let openFrom = 0
  let simTime = 0
  let nextDrop = 0
  let dropped = false
  let destroyed = false

  // ---- Layout: walls and the heading's letters ----------------------------

  const measure = () => {
    width = stage.clientWidth
    height = stage.clientHeight
    radius = (discs[0]?.offsetWidth ?? 80) / 2

    Composite.remove(world, statics)
    const half = WALL / 2
    statics = [
      Bodies.rectangle(width / 2, height + half, width + WALL * 2, WALL, STATIC_OPTIONS),
      Bodies.rectangle(width / 2, -half, width + WALL * 2, WALL, STATIC_OPTIONS),
      Bodies.rectangle(-half, height / 2, WALL, height + WALL * 2, STATIC_OPTIONS),
      Bodies.rectangle(width + half, height / 2, WALL, height + WALL * 2, STATIC_OPTIONS),
    ]

    let lettersArea = 0
    openFrom = 0
    let firstLineTop = Infinity
    if (words.length) {
      const { capTop, baseline } = capMetrics(words[0])
      for (const word of words) {
        const box = boxWithin(word, stage)
        const top = box.top + capTop
        const h = baseline - capTop
        if (box.width <= 0 || h <= 0) continue
        lettersArea += box.width * h
        if (top < firstLineTop - 1) {
          firstLineTop = top
          openFrom = box.left + box.width
        } else if (Math.abs(top - firstLineTop) <= 1) {
          openFrom = Math.max(openFrom, box.left + box.width)
        }
        // A slot narrower than a disc between a word and the stage edge would trap
        // a disc against the letters: such words reach the edge instead.
        const slot = radius * 2.2
        const left = box.left < slot ? 0 : box.left
        const right = width - (box.left + box.width) < slot ? width : box.left + box.width
        statics.push(
          Bodies.rectangle((left + right) / 2, top + h / 2, right - left, h, {
            ...STATIC_OPTIONS,
            // Softly rounded corners let the discs roll off the letters.
            chamfer: { radius: Math.min(6, h / 5) },
          }),
        )
      }
    }
    Composite.add(world, statics)

    // How many discs this layout holds comfortably.
    const free = Math.max(0, width * height - lettersArea)
    const fits = Math.floor((free * FILL_LIMIT) / (4 * radius * radius))
    target = Math.max(0, Math.min(discCount(window.innerWidth), fits, discs.length))
  }

  /**
   * A free spot along the top of the stage for a disc entering `overColumn`
   * (the open column past the end of the first line, where discs fall beside
   * the shorter lines and pile up) or anywhere (most of those land on the
   * type). Null while that zone's entry is still occupied.
   */
  const spawnPoint = (overColumn: boolean) => {
    const y = radius + 2
    const columnStart = openFrom + radius + 2
    // Only a column wide enough for a disc to fall through freely.
    const column = width - openFrom >= radius * 2.8 ? width - radius - columnStart : 0
    const bodies = live.map((disc) => disc.body)
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const x =
        overColumn && column > 0
          ? columnStart + Math.random() * column
          : radius + Math.random() * Math.max(1, width - radius * 2)
      const region = { min: { x: x - radius, y: 0 }, max: { x: x + radius, y: y + radius } }
      if (!Query.region(bodies, region).length) return { x, y }
    }
    return null
  }

  /** Six discs in ten enter over the open column; the rest anywhere. */
  const entersOverColumn = (element: HTMLElement) => discs.indexOf(element) % 5 < 3

  /** Retries (every 3 steps) a disc waits for its zone before entering anywhere. */
  const MAX_WAIT = 10
  let waited = 0

  /** Drops a disc in; false while its entry spot is occupied (it waits). */
  const addDisc = (element: HTMLElement) => {
    const overColumn = entersOverColumn(element) && waited < MAX_WAIT
    const spot = spawnPoint(overColumn) ?? (overColumn ? null : spawnPoint(true))
    if (!spot) {
      waited += 1
      return false
    }
    waited = 0
    const body = Bodies.circle(spot.x, spot.y, radius, DISC_OPTIONS)
    Body.setAngle(body, Math.random() * Math.PI * 2)
    Body.setVelocity(body, { x: (Math.random() - 0.5) * 3, y: 0 })
    Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.12)
    Composite.add(world, body)
    live.push({ body, element })
    element.toggleAttribute('data-in', true)
    return true
  }

  const removeDisc = () => {
    const disc = live.pop()
    if (!disc) return
    Composite.remove(world, disc.body)
    disc.element.removeAttribute('data-in')
    queue.unshift(disc.element)
  }

  /** After a resize: re-size the discs, match the disc count, and lift any disc now inside the letters. */
  const relayout = () => {
    const previousRadius = radius
    measure()
    if (previousRadius > 0 && Math.abs(radius - previousRadius) > 0.5) {
      const scale = radius / previousRadius
      for (const { body } of live) Body.scale(body, scale, scale)
    }
    if (!dropped) return
    while (live.length > target) removeDisc()
    // Missing discs drop in again (with the usual spacing).
    queue = discs.slice(live.length, Math.max(live.length, target))
    nextDrop = simTime
    for (const { body } of live) {
      const outside =
        body.position.x < radius ||
        body.position.x > width - radius ||
        body.position.y < radius ||
        body.position.y > height - radius
      if (outside || Query.collides(body, statics).length) {
        Body.setPosition(body, spawnPoint(false) ?? { x: width / 2, y: radius + 2 })
        Body.setVelocity(body, { x: 0, y: 0 })
      }
    }
  }

  // ---- Simulation -----------------------------------------------------------

  const pointer = { x: 0, y: 0, vx: 0, vy: 0, time: -Infinity, inside: false }
  let drag: { constraint: Matter.Constraint; body: Body; pointerId: number } | null = null

  /** A gentle push from the moving mouse: along its movement, slightly away from it, fading with distance. */
  const applyPointerForce = () => {
    if (!pointer.inside || drag || performance.now() - pointer.time > 60) return
    const reach = radius * 2.4
    for (const { body } of live) {
      const dx = body.position.x - pointer.x
      const dy = body.position.y - pointer.y
      const distance = Math.hypot(dx, dy)
      if (distance >= reach || distance < 0.001) continue
      const falloff = 1 - distance / reach
      // Force → velocity change per step is force / mass × step², so scale by mass / step².
      const k = (body.mass / (STEP * STEP)) * falloff
      Body.applyForce(body, body.position, {
        x: k * ((dx / distance) * 0.3 + pointer.vx * 0.07),
        y: k * ((dy / distance) * 0.3 + pointer.vy * 0.07),
      })
    }
  }

  const step = () => {
    if (dropped && queue.length && live.length < target && simTime >= nextDrop) {
      // The next disc waits (briefly) until its entry spot is clear.
      if (addDisc(queue[0])) {
        queue.shift()
        nextDrop = simTime + DROP_INTERVAL
      } else {
        nextDrop = simTime + STEP * 3
      }
    }
    applyPointerForce()
    Engine.update(engine, STEP)
    simTime += STEP
  }

  const render = () => {
    for (const { body, element } of live) {
      element.style.transform = `translate3d(${(body.position.x - radius).toFixed(2)}px, ${(
        body.position.y - radius
      ).toFixed(2)}px, 0) rotate(${body.angle.toFixed(4)}rad)`
    }
  }

  let carry = 0
  const tick = () => {
    carry += Math.min(gsap.ticker.deltaRatio(60) * STEP, STEP * MAX_STEPS)
    let steps = 0
    while (carry >= STEP && steps < MAX_STEPS) {
      step()
      carry -= STEP
      steps += 1
    }
    render()
  }

  /** Reduced motion: run the whole entrance ahead and show where everything settles. */
  const settle = () => {
    for (let i = 0; i < SETTLE_STEPS; i += 1) step()
    for (const { body } of live) {
      Body.setVelocity(body, { x: 0, y: 0 })
      Body.setAngularVelocity(body, 0)
    }
    render()
  }

  // ---- Running only while on screen ----------------------------------------

  let visible = false
  let running = false
  const sync = () => {
    const shouldRun = !reduceMotion && dropped && visible && !destroyed
    if (shouldRun === running) return
    running = shouldRun
    if (running) {
      carry = 0
      gsap.ticker.add(tick)
    } else {
      gsap.ticker.remove(tick)
    }
  }
  const visibility = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting
      sync()
    },
    { rootMargin: '120px 0px' },
  )
  visibility.observe(stage)

  let resizeFrame = 0
  const resize = new ResizeObserver(() => {
    cancelAnimationFrame(resizeFrame)
    resizeFrame = requestAnimationFrame(() => {
      if (destroyed) return
      relayout()
      if (reduceMotion && dropped) settle()
      else render()
    })
  })
  resize.observe(stage)

  // ---- Pointer: nudge, grab, drag and throw --------------------------------

  const local = (clientX: number, clientY: number) => {
    const box = stage.getBoundingClientRect()
    return { x: clientX - box.left, y: clientY - box.top }
  }
  const discAt = (x: number, y: number) =>
    Query.point(
      live.map((disc) => disc.body),
      { x, y },
    )[0]

  const setGrabState = (state: 'none' | 'over' | 'dragging') => {
    // An empty data-cursor gives the site cursor its hover state (see CustomCursor).
    stage.toggleAttribute('data-cursor', state !== 'none')
    stage.toggleAttribute('data-grab', state === 'over')
    stage.toggleAttribute('data-grabbing', state === 'dragging')
  }

  const onPointerMove = (event: PointerEvent) => {
    const point = local(event.clientX, event.clientY)
    const now = performance.now()
    const elapsed = Math.max(1, now - pointer.time)
    if (pointer.inside && elapsed < 100) {
      // Pointer velocity in px per simulation step.
      pointer.vx = ((point.x - pointer.x) / elapsed) * STEP
      pointer.vy = ((point.y - pointer.y) / elapsed) * STEP
    } else {
      pointer.vx = 0
      pointer.vy = 0
    }
    pointer.x = point.x
    pointer.y = point.y
    pointer.time = now
    pointer.inside = event.pointerType === 'mouse'

    if (drag && drag.pointerId === event.pointerId) {
      drag.constraint.pointA = { x: point.x, y: point.y }
      return
    }
    if (event.pointerType === 'mouse') setGrabState(discAt(point.x, point.y) ? 'over' : 'none')
  }

  const onPointerDown = (event: PointerEvent) => {
    if (drag || !event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return
    const point = local(event.clientX, event.clientY)
    const body = discAt(point.x, point.y)
    if (!body) return
    event.preventDefault()
    stage.setPointerCapture(event.pointerId)
    const constraint = Constraint.create({
      pointA: { x: point.x, y: point.y },
      bodyB: body,
      pointB: { x: point.x - body.position.x, y: point.y - body.position.y },
      length: 0,
      stiffness: 0.2,
      damping: 0.1,
    })
    Composite.add(world, constraint)
    drag = { constraint, body, pointerId: event.pointerId }
    setGrabState('dragging')
  }

  const release = (event: PointerEvent) => {
    if (!drag || drag.pointerId !== event.pointerId) return
    Composite.remove(world, drag.constraint)
    // The disc keeps the momentum it was thrown with, within a safe limit.
    const { body } = drag
    const speed = Body.getSpeed(body)
    if (speed > MAX_THROW) Body.setSpeed(body, MAX_THROW)
    drag = null
    if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId)
    const point = local(event.clientX, event.clientY)
    setGrabState(event.pointerType === 'mouse' && discAt(point.x, point.y) ? 'over' : 'none')
  }

  const onPointerLeave = () => {
    pointer.inside = false
    if (!drag) setGrabState('none')
  }

  /**
   * Touch: a gesture that starts on a disc drags it instead of scrolling the
   * page (cancelled here, before the browser starts panning); any other touch
   * scrolls as usual.
   */
  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0]
    if (event.touches.length !== 1 || !touch) return
    const point = local(touch.clientX, touch.clientY)
    if (discAt(point.x, point.y)) event.preventDefault()
  }
  const onTouchMove = (event: TouchEvent) => {
    if (drag) event.preventDefault()
  }

  if (!reduceMotion) {
    stage.addEventListener('pointermove', onPointerMove)
    stage.addEventListener('pointerdown', onPointerDown)
    stage.addEventListener('pointerup', release)
    stage.addEventListener('pointercancel', release)
    stage.addEventListener('pointerleave', onPointerLeave)
    stage.addEventListener('touchstart', onTouchStart, { passive: false })
    stage.addEventListener('touchmove', onTouchMove, { passive: false })
  }

  measure()
  // Web fonts change the letters' size: measure again once they're ready.
  void document.fonts.ready.then(() => {
    if (!destroyed) relayout()
  })

  return {
    drop() {
      if (dropped || destroyed) return
      dropped = true
      measure()
      queue = discs.slice(0, target)
      nextDrop = simTime
      if (reduceMotion) settle()
      sync()
    },
    destroy() {
      destroyed = true
      sync()
      visibility.disconnect()
      resize.disconnect()
      cancelAnimationFrame(resizeFrame)
      stage.removeEventListener('pointermove', onPointerMove)
      stage.removeEventListener('pointerdown', onPointerDown)
      stage.removeEventListener('pointerup', release)
      stage.removeEventListener('pointercancel', release)
      stage.removeEventListener('pointerleave', onPointerLeave)
      stage.removeEventListener('touchstart', onTouchStart)
      stage.removeEventListener('touchmove', onTouchMove)
      setGrabState('none')
      for (const { element } of live) {
        element.removeAttribute('data-in')
        element.style.transform = ''
      }
      Composite.clear(world, false, true)
      Engine.clear(engine)
    },
  }
}
