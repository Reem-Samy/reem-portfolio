export interface Box {
  x: number
  y: number
  w: number
  h: number
  col: number
  row: number
}

export interface Route {
  d: string
  arrow: string
  label: { x: number; y: number } | null
}

type Point = [number, number]

const RADIUS = 14
const GAP = 6

function rounded(points: Point[]) {
  let d = `M ${points[0][0]} ${points[0][1]}`
  for (let index = 1; index < points.length - 1; index += 1) {
    const [px, py] = points[index - 1]
    const [cx, cy] = points[index]
    const [nx, ny] = points[index + 1]
    const inLength = Math.hypot(cx - px, cy - py)
    const outLength = Math.hypot(nx - cx, ny - cy)
    const r = Math.min(RADIUS, inLength / 2, outLength / 2)
    const ax = cx - ((cx - px) / inLength) * r
    const ay = cy - ((cy - py) / inLength) * r
    const bx = cx + ((nx - cx) / outLength) * r
    const by = cy + ((ny - cy) / outLength) * r
    d += ` L ${ax} ${ay} Q ${cx} ${cy} ${bx} ${by}`
  }
  const last = points[points.length - 1]
  return `${d} L ${last[0]} ${last[1]}`
}

function arrowAt(points: Point[]) {
  const [ex, ey] = points[points.length - 1]
  const [sx, sy] = points[points.length - 2]
  const angle = Math.atan2(ey - sy, ex - sx)
  const size = 7
  const left: Point = [ex - size * Math.cos(angle - 0.5), ey - size * Math.sin(angle - 0.5)]
  const right: Point = [ex - size * Math.cos(angle + 0.5), ey - size * Math.sin(angle + 0.5)]
  return `M ${left[0]} ${left[1]} L ${ex} ${ey} L ${right[0]} ${right[1]}`
}

function longestMidpoint(points: Point[]) {
  let best = { length: -1, x: 0, y: 0 }
  for (let index = 1; index < points.length; index += 1) {
    const [ax, ay] = points[index - 1]
    const [bx, by] = points[index]
    const length = Math.hypot(bx - ax, by - ay)
    if (length > best.length) best = { length, x: (ax + bx) / 2, y: (ay + by) / 2 }
  }
  return { x: best.x, y: best.y }
}

export function route(a: Box, b: Box): Route {
  const acx = a.x + a.w / 2
  const acy = a.y + a.h / 2
  const bcx = b.x + b.w / 2
  const bcy = b.y + b.h / 2
  let points: Point[]

  if (a.row === b.row) {
    const forward = b.col > a.col
    const sx = forward ? a.x + a.w + GAP : a.x - GAP
    const ex = forward ? b.x - GAP : b.x + b.w + GAP
    const mid = (sx + ex) / 2
    points = Math.abs(acy - bcy) < 2 ? [[sx, acy], [ex, bcy]] : [[sx, acy], [mid, acy], [mid, bcy], [ex, bcy]]
  } else if (a.col === b.col) {
    const down = b.row > a.row
    const sy = down ? a.y + a.h + GAP : a.y - GAP
    const ey = down ? b.y - GAP : b.y + b.h + GAP
    points = [[acx, sy], [bcx, ey]]
  } else if (b.col > a.col) {
    const down = b.row > a.row
    points = [
      [a.x + a.w + GAP, acy],
      [bcx, acy],
      [bcx, down ? b.y - GAP : b.y + b.h + GAP],
    ]
  } else {
    const down = b.row > a.row
    points = [
      [acx, down ? a.y + a.h + GAP : a.y - GAP],
      [acx, bcy],
      [b.x + b.w + GAP, bcy],
    ]
  }

  return { d: rounded(points), arrow: arrowAt(points), label: longestMidpoint(points) }
}
