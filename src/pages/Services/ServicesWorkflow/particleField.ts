const GAP = 4
const DOT = 2
const STROKE = 0.9
const BURST = 0.32
const REACH = 175
const PUSH = 6500
const SPRING = 0.05
const FRICTION = 0.9

export type FieldLayout = 'corner' | 'centre'

export interface ParticleField {
  build: (layout: FieldLayout) => void
  draw: (progress: number, deltaMs: number) => void
  setPointer: (x: number, y: number) => void
  clearPointer: () => void
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

function sampleIcon(path: string, size: number): number[][] {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return []
  context.scale(size / 24, size / 24)
  context.lineWidth = STROKE
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.strokeStyle = '#fff'
  context.stroke(new Path2D(path))
  const alpha = context.getImageData(0, 0, size, size).data
  const points: number[][] = []
  for (let y = 0; y < size; y += GAP) {
    for (let x = 0; x < size; x += GAP) {
      if (alpha[(y * size + x) * 4 + 3] > 128) points.push([x, y])
    }
  }
  for (let i = points.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[points[i], points[j]] = [points[j], points[i]]
  }
  return points
}

export function createParticleField(
  canvas: HTMLCanvasElement,
  icons: string[],
  options: { interactive: boolean },
): ParticleField {
  const context = canvas.getContext('2d')
  const last = icons.length - 1
  let width = 0
  let height = 0
  let fieldSize = 0
  let count = 0
  let targets: Float32Array[] = []
  let burst = new Float32Array(0)
  let offsetX = burst
  let offsetY = burst
  let velocityX = burst
  let velocityY = burst
  let colour = '#ff641c'
  const pointer = { x: -1e4, y: -1e4 }
  let lastProgress = Number.NaN
  let moving = false

  function build(layout: FieldLayout) {
    if (!context) return
    const rect = canvas.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    width = rect.width
    height = rect.height
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)

    const corner = layout === 'corner'
    fieldSize = Math.round(corner ? Math.min(width * 0.98, height * 0.93) : Math.min(width * 0.98, height * 0.96))
    const originX = corner ? width - fieldSize * 0.92 : (width - fieldSize) / 2
    const originY = corner ? height - fieldSize : (height - fieldSize) / 2

    const sampled = icons.map((icon) => sampleIcon(icon, fieldSize))
    count = Math.max(1, ...sampled.map((points) => points.length))
    targets = sampled.map((points) => {
      const out = new Float32Array(count * 2)
      const n = points.length || 1
      for (let i = 0; i < count; i++) {
        const point = points[i % n] ?? [fieldSize / 2, fieldSize / 2]
        out[i * 2] = point[0] + originX
        out[i * 2 + 1] = point[1] + originY
      }
      return out
    })

    burst = new Float32Array(count * 2)
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2
      const reach = 0.35 + Math.random() * 0.65
      burst[i * 2] = Math.cos(angle) * reach
      burst[i * 2 + 1] = Math.sin(angle) * reach
    }
    offsetX = new Float32Array(count)
    offsetY = new Float32Array(count)
    velocityX = new Float32Array(count)
    velocityY = new Float32Array(count)
    colour = getComputedStyle(canvas).getPropertyValue('--dot-colour').trim() || colour
    lastProgress = Number.NaN
  }

  function draw(progress: number, deltaMs: number) {
    if (!context || !targets.length) return
    const pointerNear =
      pointer.x > -REACH && pointer.x < width + REACH && pointer.y > -REACH && pointer.y < height + REACH
    if (progress === lastProgress && !moving && !pointerNear) return
    lastProgress = progress

    const from = clamp(Math.floor(progress), 0, last)
    const to = Math.min(from + 1, last)
    const raw = clamp(progress - from, 0, 1)
    const t = raw * raw * (3 - 2 * raw)
    const a = targets[from]
    const b = targets[to]
    const spread = Math.sin(Math.PI * t) * fieldSize * BURST
    const steps = clamp(deltaMs / (1000 / 60), 0.25, 3)
    const friction = FRICTION ** steps
    let stillMoving = false

    context.clearRect(0, 0, width, height)
    context.fillStyle = colour
    context.beginPath()
    for (let i = 0; i < count; i++) {
      const homeX = a[i * 2] + (b[i * 2] - a[i * 2]) * t + burst[i * 2] * spread
      const homeY = a[i * 2 + 1] + (b[i * 2 + 1] - a[i * 2 + 1]) * t + burst[i * 2 + 1] * spread
      if (options.interactive) {
        const dx = homeX + offsetX[i] - pointer.x
        const dy = homeY + offsetY[i] - pointer.y
        const distanceSq = dx * dx + dy * dy
        if (distanceSq < REACH * REACH) {
          const force = (PUSH / Math.max(distanceSq, 400)) * steps
          const distance = Math.sqrt(distanceSq) || 1
          velocityX[i] += (dx / distance) * force
          velocityY[i] += (dy / distance) * force
        }
        velocityX[i] = (velocityX[i] - offsetX[i] * SPRING * steps) * friction
        velocityY[i] = (velocityY[i] - offsetY[i] * SPRING * steps) * friction
        offsetX[i] += velocityX[i] * steps
        offsetY[i] += velocityY[i] * steps
        if (!stillMoving && (Math.abs(offsetX[i]) > 0.05 || Math.abs(offsetY[i]) > 0.05)) stillMoving = true
      }
      context.rect(homeX + offsetX[i], homeY + offsetY[i], DOT, DOT)
    }
    context.fill()
    moving = stillMoving
  }

  return {
    build,
    draw,
    setPointer: (x, y) => {
      pointer.x = x
      pointer.y = y
    },
    clearPointer: () => {
      pointer.x = -1e4
      pointer.y = -1e4
    },
  }
}
