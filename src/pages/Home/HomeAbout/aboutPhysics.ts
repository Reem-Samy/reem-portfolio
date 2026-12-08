import { gsap } from 'gsap'
import type Matter from 'matter-js'

type MatterModule = typeof Matter
type Body = Matter.Body

export interface AboutPhysicsOptions {
  stage: HTMLElement
  discs: HTMLElement[]
  words: HTMLElement[]
  reduceMotion: boolean
}

export interface AboutPhysics {
  drop(): void
  destroy(): void
}

const STEP = 1000 / 60
const MAX_STEPS = 4
const DROP_INTERVAL = 85
const WALL = 400
const MAX_THROW = 38
const SETTLE_STEPS = 720

export const discCount = (width: number) => (width >= 1200 ? 18 : width >= 768 ? 12 : 8)
const FILL_LIMIT = 0.42

const DISC_OPTIONS: Matter.IChamferableBodyDefinition = {
  restitution: 0.32,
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
    const a = ancestor.getBoundingClientRect()
    const e = element.getBoundingClientRect()
    return { left: e.left - a.left, top: e.top - a.top, width: e.width, height: e.height }
  }
  return { left, top, width: element.offsetWidth, height: element.offsetHeight }
}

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
  const live: { body: Body; element: HTMLElement }[] = []
  let queue: HTMLElement[] = []
  let width = 0
  let height = 0
  let radius = 0
  let target = 0
  let openFrom = 0
  let simTime = 0
  let nextDrop = 0
  let dropped = false
  let destroyed = false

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
        const slot = radius * 2.2
        const left = box.left < slot ? 0 : box.left
        const right = width - (box.left + box.width) < slot ? width : box.left + box.width
        statics.push(
          Bodies.rectangle((left + right) / 2, top + h / 2, right - left, h, {
            ...STATIC_OPTIONS,
            chamfer: { radius: Math.min(6, h / 5) },
          }),
        )
      }
    }
    Composite.add(world, statics)

    const free = Math.max(0, width * height - lettersArea)
    const fits = Math.floor((free * FILL_LIMIT) / (4 * radius * radius))
    target = Math.max(0, Math.min(discCount(window.innerWidth), fits, discs.length))
  }

  const spawnPoint = (overColumn: boolean) => {
    const y = radius + 2
    const columnStart = openFrom + radius + 2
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

  const entersOverColumn = (element: HTMLElement) => discs.indexOf(element) % 5 < 3

  const MAX_WAIT = 10
  let waited = 0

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

  const relayout = () => {
    const previousRadius = radius
    measure()
    if (previousRadius > 0 && Math.abs(radius - previousRadius) > 0.5) {
      const scale = radius / previousRadius
      for (const { body } of live) Body.scale(body, scale, scale)
    }
    if (!dropped) return
    while (live.length > target) removeDisc()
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

  const pointer = { x: 0, y: 0, vx: 0, vy: 0, time: -Infinity, inside: false }
  let drag: { constraint: Matter.Constraint; body: Body; pointerId: number } | null = null

  const applyPointerForce = () => {
    if (!pointer.inside || drag || performance.now() - pointer.time > 60) return
    const reach = radius * 2.4
    for (const { body } of live) {
      const dx = body.position.x - pointer.x
      const dy = body.position.y - pointer.y
      const distance = Math.hypot(dx, dy)
      if (distance >= reach || distance < 0.001) continue
      const falloff = 1 - distance / reach
      const k = (body.mass / (STEP * STEP)) * falloff
      Body.applyForce(body, body.position, {
        x: k * ((dx / distance) * 0.3 + pointer.vx * 0.07),
        y: k * ((dy / distance) * 0.3 + pointer.vy * 0.07),
      })
    }
  }

  const step = () => {
    if (dropped && queue.length && live.length < target && simTime >= nextDrop) {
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

  const settle = () => {
    for (let i = 0; i < SETTLE_STEPS; i += 1) step()
    for (const { body } of live) {
      Body.setVelocity(body, { x: 0, y: 0 })
      Body.setAngularVelocity(body, 0)
    }
    render()
  }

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
    stage.toggleAttribute('data-cursor', state !== 'none')
    stage.toggleAttribute('data-grab', state === 'over')
    stage.toggleAttribute('data-grabbing', state === 'dragging')
  }

  const onPointerMove = (event: PointerEvent) => {
    const point = local(event.clientX, event.clientY)
    const now = performance.now()
    const elapsed = Math.max(1, now - pointer.time)
    if (pointer.inside && elapsed < 100) {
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
