export interface StageMetrics {
  width: number
  height: number
  folder: { left: number; top: number; width: number; height: number }
  mouth: number
  card: { width: number; height: number }
}

export interface CardPlacement {
  x: number
  y: number
  rotation: number
}

export interface CardFlight {
  from: CardPlacement
  to: CardPlacement
  path: string
  card: { path: string; from: CardPlacement; to: CardPlacement }
  duration: number
  delay: number
  depth: number
  bob: { y: number; rotation: number; duration: number }
}

export function seededRandom(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const NARROW = 600
const round = (value: number) => Math.round(value * 10) / 10

function closedPlacements(count: number, m: StageMetrics): CardPlacement[] {
  const centre = m.folder.left + m.folder.width / 2
  const peek = m.card.height * 0.36
  const spread = m.folder.width * 0.21
  const peeking = [
    { x: -spread, rotation: -8 },
    { x: spread, rotation: 7 },
    { x: 0, rotation: -1 },
  ]
  return Array.from({ length: count }, (_, index) => {
    const shown = peeking[index]
    if (shown) return { x: centre + shown.x, y: m.mouth + m.card.height / 2 - peek, rotation: shown.rotation }
    const offset = ((index % 5) - 2) * m.folder.width * 0.08
    return { x: centre + offset, y: m.mouth + m.card.height / 2 + 6, rotation: ((index % 3) - 1) * 4 }
  })
}

function openSlots(count: number, m: StageMetrics): { x: number; y: number }[] {
  const pad = m.card.width * 0.16
  const top = pad + m.card.height / 2
  const centre = m.folder.left + m.folder.width / 2

  if (m.width >= NARROW) {
    const radiusX = Math.min(m.width / 2 - m.card.width / 2 - pad, m.width * 0.44)
    const radiusY = (m.mouth - top) / 0.95
    const arcs = [
      { r: 0.55, angles: [-58, -20, 20, 58] },
      { r: 0.95, angles: [-78, -48, -16, 16, 48, 78] },
    ]
    const slots = arcs.flatMap(({ r, angles }) =>
      angles.map((deg) => {
        const rad = (deg * Math.PI) / 180
        return { x: centre + radiusX * r * Math.sin(rad), y: m.mouth - radiusY * r * Math.cos(rad) }
      }),
    )
    return fill(slots, count)
  }

  const rows = [[0.17, 0.5, 0.83], [0.3, 0.7], [0.17, 0.5, 0.83], [0.27, 0.73]]
  const bottom = m.mouth - m.card.height / 2 - m.card.height * 0.15
  const step = (bottom - top) / (rows.length - 1)
  const slots = rows.flatMap((xs, row) => xs.map((fx) => ({ x: m.width * fx, y: top + row * step })))
  return fill(slots, count)
}

function fill(slots: { x: number; y: number }[], count: number) {
  return Array.from({ length: count }, (_, index) => {
    const slot = slots[index % slots.length]
    const lap = Math.floor(index / slots.length)
    return { x: slot.x + lap * 24, y: slot.y + lap * 18 }
  })
}

function separate(points: { x: number; y: number }[], m: StageMetrics) {
  const minX = m.card.width * 0.94
  const minY = m.card.height * 0.9
  const pad = m.card.width * 0.16
  const halfW = m.card.width / 2
  const halfH = m.card.height / 2
  const keepIn = (p: { x: number; y: number }) => {
    p.x = Math.min(Math.max(p.x, pad + halfW), m.width - pad - halfW)
    p.y = Math.min(Math.max(p.y, pad + halfH), m.height - pad - halfH)
  }
  const block = {
    left: m.folder.left - halfW,
    right: m.folder.left + m.folder.width + halfW,
    top: m.folder.top - halfH,
  }

  for (let pass = 0; pass < 40; pass += 1) {
    for (let i = 0; i < points.length; i += 1) {
      for (let j = i + 1; j < points.length; j += 1) {
        const a = points[i]
        const b = points[j]
        const dx = b.x - a.x
        const dy = b.y - a.y
        const overlapX = minX - Math.abs(dx)
        const overlapY = minY - Math.abs(dy)
        if (overlapX <= 0 || overlapY <= 0) continue
        if (overlapX < overlapY) {
          const shift = (overlapX / 2) * (dx >= 0 ? 1 : -1)
          a.x -= shift
          b.x += shift
        } else {
          const shift = (overlapY / 2) * (dy >= 0 ? 1 : -1)
          a.y -= shift
          b.y += shift
        }
      }
    }
    for (const p of points) {
      if (p.x > block.left && p.x < block.right && p.y > block.top) {
        const up = p.y - block.top
        const side = Math.min(p.x - block.left, block.right - p.x)
        if (up <= side) p.y = block.top
        else p.x = p.x - block.left < block.right - p.x ? block.left : block.right
      }
      keepIn(p)
    }
  }
  return points
}

export function planFlights(count: number, m: StageMetrics, seed: number): CardFlight[] {
  const random = seededRandom(seed)
  const between = (min: number, max: number) => min + random() * (max - min)

  const slots = openSlots(count, m)
  for (let i = slots.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[slots[i], slots[j]] = [slots[j], slots[i]]
  }
  const jitterX = m.card.width * 0.22
  const jitterY = m.card.height * 0.14
  const targets = separate(
    slots.map((slot) => ({ x: slot.x + between(-jitterX, jitterX), y: slot.y + between(-jitterY, jitterY) })),
    m,
  )

  const centre = m.folder.left + m.folder.width / 2
  const closed = closedPlacements(count, m)
  return closed.map((from, index) => {
    const target = targets[index]
    const side = Math.sign(target.x - centre) || 1
    const lean = Math.min(Math.abs(target.x - centre) / (m.width / 2), 1)
    const to = { x: round(target.x), y: round(target.y), rotation: round(side * (2 + lean * 8) + between(-4, 4)) }

    const ceiling = m.card.width * 0.16 + m.card.height / 2
    const rise = (from.y - to.y) * between(0.45, 0.7) + m.card.height * 0.4
    const c1 = { x: from.x + (to.x - from.x) * between(-0.05, 0.12), y: Math.max(from.y - rise, ceiling) }
    const c2 = {
      x: to.x - (to.x - from.x) * between(0.1, 0.35),
      y: Math.max(to.y - m.card.height * between(0.15, 0.5), ceiling),
    }
    const curve = (dy: number) =>
      `M${round(from.x)},${round(from.y + dy)} C${round(c1.x)},${round(c1.y + dy)} ${round(c2.x)},${round(c2.y + dy)} ${to.x},${round(to.y + dy)}`
    const up = -m.height

    return {
      from,
      to,
      path: curve(0),
      card: {
        path: curve(up),
        from: { ...from, y: round(from.y + up) },
        to: { ...to, y: round(to.y + up) },
      },
      duration: round(between(0.85, 1.2)),
      delay: round(0.3 + index * 0.07 + between(0, 0.05)),
      depth: round(between(6, 18)),
      bob: { y: round(between(4, 8)), rotation: round(between(0.8, 2)), duration: round(between(2.4, 3.6)) },
    }
  })
}
