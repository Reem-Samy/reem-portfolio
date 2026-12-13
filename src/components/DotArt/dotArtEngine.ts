export interface DotMotion {
  cx?: number
  cy?: number
  spin?: number
  floatX?: number
  floatY?: number
  orbitX?: number
  orbitY?: number
  scaleX?: number
  scaleY?: number
  speed?: number
  phase?: number
}

export interface DotShape {
  d: string
  fill?: boolean
  tone?: 'accent' | 'paper'
  motion?: DotMotion
}

export interface DotArtOptions {
  fit?: number
  interactive?: boolean
  still?: boolean
}

export interface DotArtEngine {
  build: () => void
  setActive: (active: boolean) => void
  setForm: (form: number) => void
  reveal: (delay?: number) => void
  setPointer: (x: number, y: number) => void
  clearPointer: () => void
  frame: (deltaMs: number) => boolean
}

const VIEW = 100
const STROKE = 3.4
const REACH = 120
const PUSH = 4200
const SPRING = 0.06
const FRICTION = 0.88
const IDLE_ALPHA = 0.5

interface ShapeDots {
  tone: 'accent' | 'paper'
  motion: DotMotion | null
  points: Float32Array
  burst: Float32Array
  offsets: Float32Array
  velocity: Float32Array
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const smooth = (t: number) => t * t * (3 - 2 * t)

function sample(context: CanvasRenderingContext2D, shape: DotShape, size: number, gap: number) {
  context.setTransform(1, 0, 0, 1, 0, 0)
  context.clearRect(0, 0, size, size)
  context.setTransform(size / VIEW, 0, 0, size / VIEW, 0, 0)
  const path = new Path2D(shape.d)
  if (shape.fill) {
    context.fillStyle = '#fff'
    context.fill(path)
  } else {
    context.lineWidth = STROKE
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.strokeStyle = '#fff'
    context.stroke(path)
  }
  const alpha = context.getImageData(0, 0, size, size).data
  const points: number[] = []
  for (let y = 0; y < size; y += gap) {
    for (let x = 0; x < size; x += gap) {
      if (alpha[(y * size + x) * 4 + 3] > 120) points.push(x, y)
    }
  }
  return new Float32Array(points)
}

export function createDotArt(canvas: HTMLCanvasElement, shapes: DotShape[], options: DotArtOptions = {}): DotArtEngine {
  const context = canvas.getContext('2d')
  const fit = options.fit ?? 0.92
  let width = 0
  let height = 0
  let size = 0
  let originX = 0
  let originY = 0
  let dot = 2
  let dots: ShapeDots[] = []
  let accent = '#ff641c'
  let paper = '#fdfdfd'
  let time = 0
  let energy = 0
  let energyTarget = 0
  let form = options.still ? 1 : 0
  let formTarget = form
  let formDelay = 0
  let settling = false
  let dirty = true
  const pointer = { x: -1e4, y: -1e4 }

  function build() {
    if (!context) return
    if (!canvas.clientWidth || !canvas.clientHeight) return
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    size = Math.max(40, Math.round(Math.min(width, height) * fit))
    originX = (width - size) / 2
    originY = (height - size) / 2
    const gap = size < 180 ? 3 : size < 420 ? 4 : 5
    dot = gap <= 3 ? 1.5 : 2
    const scratch = document.createElement('canvas')
    scratch.width = scratch.height = size
    const scratchContext = scratch.getContext('2d', { willReadFrequently: true })
    if (!scratchContext) return
    dots = shapes.map((shape) => {
      const points = sample(scratchContext, shape, size, gap)
      const count = points.length / 2
      const burst = new Float32Array(count * 2)
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2
        const reach = 0.25 + Math.random() * 0.75
        burst[i * 2] = Math.cos(angle) * reach * size * 0.55
        burst[i * 2 + 1] = Math.sin(angle) * reach * size * 0.55
      }
      return {
        tone: shape.tone ?? 'accent',
        motion: shape.motion ?? null,
        points,
        burst,
        offsets: new Float32Array(count * 2),
        velocity: new Float32Array(count * 2),
      }
    })
    const style = getComputedStyle(canvas)
    accent = style.getPropertyValue('--dot-accent').trim() || accent
    paper = style.getPropertyValue('--dot-paper').trim() || paper
    dirty = true
  }

  function transformFor(motion: DotMotion | null) {
    if (!motion) return null
    const scale = size / VIEW
    const cx = (motion.cx ?? 50) * scale
    const cy = (motion.cy ?? 50) * scale
    const speed = motion.speed ?? 1
    const wave = time * speed + (motion.phase ?? 0)
    const angle = (motion.spin ?? 0) * time
    const sx = 1 + (motion.scaleX ?? 0) * Math.sin(wave)
    const sy = 1 + (motion.scaleY ?? 0) * Math.sin(wave)
    const tx =
      ((motion.floatX ?? 0) * Math.sin(wave) + (motion.orbitX ?? 0) * Math.cos(wave)) * scale
    const ty =
      ((motion.floatY ?? 0) * Math.sin(wave) + (motion.orbitY ?? 0) * Math.sin(wave)) * scale
    return { cx, cy, cos: Math.cos(angle), sin: Math.sin(angle), sx, sy, tx, ty }
  }

  function frame(deltaMs: number) {
    if (!context || !dots.length) return false
    const steps = clamp(deltaMs / (1000 / 60), 0.25, 3)
    const seconds = deltaMs / 1000
    const before = energy
    energy += (energyTarget - energy) * Math.min(1, seconds * 4)
    if (options.still || Math.abs(energyTarget - energy) < 0.002) energy = energyTarget
    if (formDelay > 0) formDelay -= seconds
    else if (form !== formTarget) {
      const direction = Math.sign(formTarget - form)
      form = clamp(form + direction * seconds * 0.9, 0, 1)
      if ((direction > 0 && form > formTarget) || (direction < 0 && form < formTarget)) form = formTarget
    }
    if (!options.still) time += seconds * energy
    const pointerNear =
      options.interactive !== false &&
      !options.still &&
      pointer.x > -REACH &&
      pointer.x < width + REACH &&
      pointer.y > -REACH &&
      pointer.y < height + REACH
    const animating = (!options.still && energy > 0.001) || energy !== before || form !== formTarget || formDelay > 0
    if (!animating && !pointerNear && !settling && !dirty) return false
    dirty = false

    const ratio = canvas.width / (width || 1)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.clearRect(0, 0, width, height)
    const eased = smooth(form)
    const spread = 1 - eased
    const friction = FRICTION ** steps
    let moving = false
    const alpha = IDLE_ALPHA + (1 - IDLE_ALPHA) * energy

    for (const tone of ['paper', 'accent'] as const) {
      context.globalAlpha = alpha * (tone === 'paper' ? 0.9 : 1)
      context.fillStyle = tone === 'accent' ? accent : paper
      context.beginPath()
      for (const group of dots) {
        if (group.tone !== tone) continue
        const transform = transformFor(group.motion)
        const { points, burst, offsets, velocity } = group
        const count = points.length / 2
        for (let i = 0; i < count; i++) {
          let x = points[i * 2]
          let y = points[i * 2 + 1]
          if (transform) {
            const dx = (x - transform.cx) * transform.sx
            const dy = (y - transform.cy) * transform.sy
            x = transform.cx + dx * transform.cos - dy * transform.sin + transform.tx
            y = transform.cy + dx * transform.sin + dy * transform.cos + transform.ty
          }
          x += originX + burst[i * 2] * spread
          y += originY + burst[i * 2 + 1] * spread
          if (pointerNear || offsets[i * 2] !== 0 || offsets[i * 2 + 1] !== 0) {
            const px = x + offsets[i * 2] - pointer.x
            const py = y + offsets[i * 2 + 1] - pointer.y
            const distanceSq = px * px + py * py
            if (pointerNear && distanceSq < REACH * REACH) {
              const force = (PUSH / Math.max(distanceSq, 300)) * steps
              const distance = Math.sqrt(distanceSq) || 1
              velocity[i * 2] += (px / distance) * force
              velocity[i * 2 + 1] += (py / distance) * force
            }
            velocity[i * 2] = (velocity[i * 2] - offsets[i * 2] * SPRING * steps) * friction
            velocity[i * 2 + 1] = (velocity[i * 2 + 1] - offsets[i * 2 + 1] * SPRING * steps) * friction
            offsets[i * 2] += velocity[i * 2] * steps
            offsets[i * 2 + 1] += velocity[i * 2 + 1] * steps
            if (Math.abs(offsets[i * 2]) < 0.04 && Math.abs(offsets[i * 2 + 1]) < 0.04 && !pointerNear) {
              offsets[i * 2] = 0
              offsets[i * 2 + 1] = 0
              velocity[i * 2] = 0
              velocity[i * 2 + 1] = 0
            } else moving = true
          }
          context.rect(x + offsets[i * 2], y + offsets[i * 2 + 1], dot, dot)
        }
      }
      context.fill()
    }
    context.globalAlpha = 1
    settling = moving
    return true
  }

  return {
    build,
    frame,
    setActive: (active) => {
      energyTarget = active ? 1 : 0
      dirty = true
    },
    setForm: (next) => {
      form = formTarget = clamp(next, 0, 1)
      formDelay = 0
      dirty = true
    },
    reveal: (delay = 0) => {
      formTarget = 1
      formDelay = delay
      dirty = true
    },
    setPointer: (x, y) => {
      pointer.x = x
      pointer.y = y
    },
    clearPointer: () => {
      pointer.x = -1e4
      pointer.y = -1e4
      dirty = true
    },
  }
}
