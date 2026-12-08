import * as THREE from 'three'
import { LineMaterial } from 'three/addons/lines/LineMaterial.js'
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js'
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js'

const MIN_LATITUDE = -46
const MAX_LATITUDE = 58
const GOLDEN_ANGLE = 137.508
const SEED = 11
const LABEL_GAP = 10
const LABEL_PADDING = 6
const EDGE_ALLOWANCE = 8
const FADE_FROM = 0.18
const FADE_TO = 0.5
const DOT_FADE_FROM = 0.02
const DOT_FADE_TO = 0.32
const KEEP_BONUS = 0.12
const OPACITY_EASE = 7
const HOVER_EASE = 10
const HOVER_SCALE = 0.08
const ARC_STEPS = 48
const ARC_LIFT = 0.075
const ARC_MIN_DEGREES = 24
const ARC_MAX_DEGREES = 62
const ARC_OPACITY = 0.8
const DASH_SPEED = 0.06

export interface GlobeLabelNode {
  root: HTMLElement
  dot: HTMLElement
  pill: HTMLElement
}

interface Marker {
  node: GlobeLabelNode
  local: THREE.Vector3
  world: THREE.Vector3
  facing: number
  x: number
  y: number
  width: number
  height: number
  opacity: number
  hover: number
  hovered: boolean
  shown: boolean
  onEnter: (event: PointerEvent) => void
  onLeave: (event: PointerEvent) => void
}

interface Arc {
  from: number
  to: number
  mid: THREE.Vector3
  line: LineSegments2
  material: LineMaterial
  opacity: number
}

interface Rect {
  left: number
  top: number
  right: number
  bottom: number
}

function seeded(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function anchorPoints(count: number) {
  const random = seeded(SEED)
  const low = Math.sin(THREE.MathUtils.degToRad(MIN_LATITUDE))
  const high = Math.sin(THREE.MathUtils.degToRad(MAX_LATITUDE))
  const points: THREE.Vector3[] = []
  for (let index = 0; index < count; index += 1) {
    const share = (index + 0.5) / count
    const height = THREE.MathUtils.clamp(THREE.MathUtils.lerp(low, high, share) + (random() - 0.5) * 0.1, -0.95, 0.95)
    const latitude = Math.asin(height)
    const longitude = THREE.MathUtils.degToRad(((index * GOLDEN_ANGLE + (random() - 0.5) * 24) % 360) - 180)
    points.push(
      new THREE.Vector3(
        Math.cos(latitude) * Math.sin(longitude),
        Math.sin(latitude),
        Math.cos(latitude) * Math.cos(longitude),
      ),
    )
  }
  return points
}

function arcPairs(points: THREE.Vector3[]) {
  const pairs: [number, number][] = []
  const used = new Set<string>()
  for (let from = 0; from < points.length; from += 2) {
    let best = -1
    let bestAngle = Infinity
    for (let to = 0; to < points.length; to += 1) {
      if (to === from || used.has(`${Math.min(from, to)}-${Math.max(from, to)}`)) continue
      const angle = THREE.MathUtils.radToDeg(points[from].angleTo(points[to]))
      if (angle >= ARC_MIN_DEGREES && angle <= ARC_MAX_DEGREES && angle < bestAngle) {
        best = to
        bestAngle = angle
      }
    }
    if (best < 0) continue
    used.add(`${Math.min(from, best)}-${Math.max(from, best)}`)
    pairs.push([from, best])
  }
  return pairs
}

function arcPositions(a: THREE.Vector3, b: THREE.Vector3) {
  const angle = a.angleTo(b)
  const out: number[] = []
  let previous = a.clone()
  for (let step = 1; step <= ARC_STEPS; step += 1) {
    const t = step / ARC_STEPS
    const point = a
      .clone()
      .multiplyScalar(Math.sin((1 - t) * angle) / Math.sin(angle))
      .add(b.clone().multiplyScalar(Math.sin(t * angle) / Math.sin(angle)))
      .multiplyScalar(1 + ARC_LIFT * angle * Math.sin(Math.PI * t))
    out.push(previous.x, previous.y, previous.z, point.x, point.y, point.z)
    previous = point
  }
  return out
}

function visibleCount(width: number) {
  if (width < 340) return 4
  if (width < 480) return 5
  return 7
}

const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt)

const overlaps = (a: Rect, b: Rect) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top

export function createMarkers(spin: THREE.Group, camera: THREE.PerspectiveCamera, colour: THREE.Color) {
  let markers: Marker[] = []
  let arcs: Arc[] = []
  let anyHovered = false
  const cameraPosition = new THREE.Vector3()
  const toCamera = new THREE.Vector3()
  const projected = new THREE.Vector3()
  const resolution = new THREE.Vector2(1, 1)

  const clearArcs = () => {
    for (const arc of arcs) {
      spin.remove(arc.line)
      arc.line.geometry.dispose()
      arc.material.dispose()
    }
    arcs = []
  }

  const detach = () => {
    for (const marker of markers) {
      marker.node.pill.removeEventListener('pointerenter', marker.onEnter)
      marker.node.pill.removeEventListener('pointerleave', marker.onLeave)
    }
  }

  const refreshHover = () => {
    anyHovered = markers.some((marker) => marker.hovered)
  }

  const setHovered = (marker: Marker, hovered: boolean) => {
    marker.hovered = hovered
    if (hovered) marker.node.root.dataset.hovered = ''
    else delete marker.node.root.dataset.hovered
    refreshHover()
  }

  const measure = () => {
    for (const marker of markers) {
      marker.width = marker.node.pill.offsetWidth
      marker.height = marker.node.pill.offsetHeight
    }
  }

  const setNodes = (nodes: GlobeLabelNode[]) => {
    detach()
    clearArcs()
    const points = anchorPoints(nodes.length)
    markers = nodes.map((node, index) => {
      const marker: Marker = {
        node,
        local: points[index],
        world: new THREE.Vector3(),
        facing: -1,
        x: 0,
        y: 0,
        width: 0,
        height: 0,
        opacity: 0,
        hover: 0,
        hovered: false,
        shown: false,
        onEnter: (event) => {
          if (event.pointerType === 'mouse' && marker.opacity > 0.4) setHovered(marker, true)
        },
        onLeave: (event) => {
          if (event.pointerType === 'mouse') setHovered(marker, false)
        },
      }
      node.pill.addEventListener('pointerenter', marker.onEnter)
      node.pill.addEventListener('pointerleave', marker.onLeave)
      return marker
    })
    arcs = arcPairs(points).map(([from, to]) => {
      const geometry = new LineSegmentsGeometry()
      geometry.setPositions(arcPositions(points[from], points[to]))
      const material = new LineMaterial({
        color: colour,
        linewidth: 1.8,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        dashed: true,
        dashSize: 0.02,
        gapSize: 0.03,
      })
      material.resolution.copy(resolution)
      const line = new LineSegments2(geometry, material)
      line.computeLineDistances()
      line.renderOrder = 3
      spin.add(line)
      return { from, to, mid: points[from].clone().add(points[to]).normalize(), line, material, opacity: 0 }
    })
    refreshHover()
    measure()
  }

  const setResolution = (width: number, height: number) => {
    resolution.set(width, height)
    for (const arc of arcs) arc.material.resolution.copy(resolution)
    measure()
  }

  const clearHover = () => {
    for (const marker of markers) if (marker.hovered) setHovered(marker, false)
  }

  const facingOf = (local: THREE.Vector3, target: THREE.Vector3) => {
    target.copy(local).applyMatrix4(spin.matrixWorld)
    toCamera.copy(cameraPosition).sub(target).normalize()
    return target.dot(toCamera) / target.length()
  }

  const update = (dt: number, still: boolean, width: number, height: number) => {
    if (!markers.length || !width || !height) return
    spin.updateWorldMatrix(true, false)
    camera.getWorldPosition(cameraPosition)

    for (const marker of markers) {
      marker.facing = facingOf(marker.local, marker.world)
      projected.copy(marker.world).project(camera)
      marker.x = (projected.x + 1) * 0.5 * width
      marker.y = (1 - projected.y) * 0.5 * height
    }

    const limit = visibleCount(width)
    const ranked = markers
      .filter((marker) => marker.facing > FADE_FROM || marker.hovered)
      .sort((a, b) => {
        const score = (marker: Marker) => marker.facing + (marker.shown ? KEEP_BONUS : 0) + (marker.hovered ? 10 : 0)
        return score(b) - score(a)
      })
    const taken: Rect[] = []
    const accepted = new Set<Marker>()
    for (const marker of ranked) {
      if (accepted.size >= limit) break
      const left = THREE.MathUtils.clamp(marker.x - marker.width / 2, -EDGE_ALLOWANCE, width - marker.width + EDGE_ALLOWANCE)
      const top = marker.y - LABEL_GAP - marker.height
      const rect = {
        left: left - LABEL_PADDING,
        top: top - LABEL_PADDING,
        right: left + marker.width + LABEL_PADDING,
        bottom: top + marker.height + LABEL_PADDING,
      }
      if (taken.some((other) => overlaps(rect, other))) continue
      taken.push(rect)
      accepted.add(marker)
    }

    for (const marker of markers) {
      marker.shown = accepted.has(marker)
      const target = marker.shown ? THREE.MathUtils.smoothstep(marker.facing, FADE_FROM, FADE_TO) : 0
      marker.opacity = still ? target : marker.opacity + (target - marker.opacity) * ease(OPACITY_EASE, dt)
      if (marker.hovered && marker.opacity < 0.2) setHovered(marker, false)
      const hoverTarget = marker.hovered ? 1 : 0
      marker.hover = still ? hoverTarget : marker.hover + (hoverTarget - marker.hover) * ease(HOVER_EASE, dt)

      const { dot, pill } = marker.node
      const dotOpacity = THREE.MathUtils.smoothstep(marker.facing, DOT_FADE_FROM, DOT_FADE_TO) * (0.5 + 0.5 * marker.opacity)
      dot.style.opacity = dotOpacity.toFixed(3)
      dot.style.visibility = dotOpacity > 0.01 ? 'visible' : 'hidden'
      dot.style.transform = `translate3d(${marker.x.toFixed(1)}px, ${marker.y.toFixed(1)}px, 0) scale(${(1 + marker.hover * 0.8).toFixed(3)})`

      const left = THREE.MathUtils.clamp(marker.x - marker.width / 2, -EDGE_ALLOWANCE, width - marker.width + EDGE_ALLOWANCE)
      const top = marker.y - LABEL_GAP - marker.height
      const scale = (0.82 + 0.18 * marker.opacity) * (1 + HOVER_SCALE * marker.hover)
      pill.style.opacity = marker.opacity.toFixed(3)
      pill.style.visibility = marker.opacity > 0.02 ? 'visible' : 'hidden'
      pill.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`
    }

    for (const arc of arcs) {
      const facing = facingOf(arc.mid, projected)
      const lit = markers[arc.from].hovered || markers[arc.to].hovered
      const target = THREE.MathUtils.smoothstep(facing, 0.05, 0.45) * (lit ? 1 : ARC_OPACITY)
      arc.opacity = still ? target : arc.opacity + (target - arc.opacity) * ease(OPACITY_EASE, dt)
      arc.material.opacity = arc.opacity
      arc.line.visible = arc.opacity > 0.01
      if (!still) arc.material.dashOffset -= DASH_SPEED * dt
    }
  }

  return {
    setNodes,
    measure,
    setResolution,
    update,
    clearHover,
    hovering: () => anyHovered,
    dispose: () => {
      detach()
      clearArcs()
      markers = []
    },
  }
}
