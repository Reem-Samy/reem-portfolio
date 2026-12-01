/*
 * Geometry, textures, and lighting for the lanyard scene.
 *
 * Adapted from the React Bits "Lanyard" component by David Haz
 * (https://reactbits.dev/components/lanyard), MIT + Commons Clause license —
 * see THIRD_PARTY_NOTICES.md. The strap geometry and fabric weave are kept as
 * published; the holder geometry and the brand-tinted environment lighting
 * were written for this project.
 */
import * as THREE from 'three'

interface PathLike {
  moveTo(x: number, y: number): unknown
  lineTo(x: number, y: number): unknown
  bezierCurveTo(c1x: number, c1y: number, c2x: number, c2y: number, x: number, y: number): unknown
}

/** Cross-section columns of the strap (0–1 across its width) and how much each edge curls. */
export const BAND_COLUMNS = [0, 0.07, 0.93, 1]
export const BAND_BEND = [-0.95, -0.28, 0.28, 0.95]

export const seeded = (start: number) => {
  let state = start >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const traceRoundedRect = (
  path: PathLike,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) => {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2))
  const k = r * 0.4477
  path.moveTo(x + r, y)
  path.lineTo(x + width - r, y)
  path.bezierCurveTo(x + width - k, y, x + width, y + k, x + width, y + r)
  path.lineTo(x + width, y + height - r)
  path.bezierCurveTo(x + width, y + height - k, x + width - k, y + height, x + width - r, y + height)
  path.lineTo(x + r, y + height)
  path.bezierCurveTo(x + k, y + height, x, y + height - k, x, y + height - r)
  path.lineTo(x, y + r)
  path.bezierCurveTo(x, y + k, x + k, y, x + r, y)
}

export const buildBandGeometry = (count: number) => {
  const columns = BAND_COLUMNS.length
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * columns * 3), 3))
  geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(count * columns * 3), 3))
  geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * columns * 2), 2))
  const index: number[] = []
  for (let i = 0; i < count - 1; i++) {
    for (let c = 0; c < columns - 1; c++) {
      const a = i * columns + c
      index.push(a, a + columns, a + 1, a + 1, a + columns, a + columns + 1)
    }
  }
  geometry.setIndex(index)
  return geometry
}

export const buildWeaveTexture = () => {
  const size = 128
  const threads = 8
  const random = seeded(19)
  const fiber = Float32Array.from({ length: size * size }, () => random())
  const profile = (f: number) => Math.sqrt(Math.max(0, 1 - 4 * f * f))
  const height = (x: number, y: number) => {
    const px = ((x % size) + size) % size
    const py = ((y % size) + size) % size
    const u = (px / size) * threads
    const v = (py / size) * threads
    const cu = Math.floor(u)
    const cv = Math.floor(v)
    const fu = u - cu - 0.5
    const fv = v - cv - 0.5
    const lift = (cu + cv) % 2 === 0
    const warp = profile(fu) * (0.55 + 0.45 * Math.cos(fv * Math.PI * (lift ? 1 : 0.6)))
    const weft = profile(fv) * (0.55 + 0.45 * Math.cos(fu * Math.PI * (lift ? 0.6 : 1)))
    return (lift ? Math.max(warp, weft * 0.7) : Math.max(weft, warp * 0.7)) + fiber[py * size + px] * 0.08
  }
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (height(x - 1, y) - height(x + 1, y)) * 1.6
      const ny = (height(x, y - 1) - height(x, y + 1)) * 1.6
      const length = Math.hypot(nx, ny, 1)
      const i = (y * size + x) * 4
      data[i] = ((nx / length) * 0.5 + 0.5) * 255
      data[i + 1] = ((ny / length) * 0.5 + 0.5) * 255
      data[i + 2] = ((1 / length) * 0.5 + 0.5) * 255
      data[i + 3] = 255
    }
  }
  const texture = new THREE.DataTexture(data, size, size)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.magFilter = THREE.LinearFilter
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

export interface HolderShape {
  width: number
  height: number
  radius: number
  depth: number
  /** Lanyard slot cut through the top of the holder. */
  slot: { width: number; height: number; y: number }
}

const roundedRect = (target: PathLike, width: number, height: number, radius: number, y = 0) =>
  traceRoundedRect(target, -width / 2, y - height / 2, width, height, radius)

const holderOutline = (shape: HolderShape) => {
  const outline = new THREE.Shape()
  roundedRect(outline, shape.width, shape.height, shape.radius)
  const slot = new THREE.Path()
  roundedRect(slot, shape.slot.width, shape.slot.height, shape.slot.height / 2, shape.slot.y)
  outline.holes.push(slot)
  return outline
}

/**
 * The glass holder as a solid slab. Group 0 holds the front/back caps and
 * group 1 the bevelled sides, so the caps can stay invisible (the artwork
 * shows the holder's face) while the sides catch light as glass edges.
 */
export const buildHolderGeometry = (shape: HolderShape) => {
  const bevel = shape.depth * 0.3
  const geometry = new THREE.ExtrudeGeometry(holderOutline(shape), {
    depth: shape.depth - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 24,
  })
  geometry.translate(0, 0, -(shape.depth - bevel * 2) / 2)
  return geometry
}

/** Flat holder outline, used for the glass reflection layer and for picking. */
export const buildHolderFace = (shape: HolderShape) => new THREE.ShapeGeometry(holderOutline(shape), 24)

/**
 * Studio lighting baked into an environment map: soft white softboxes plus
 * violet and gold strips, so reflections on the glass and strap pick up the
 * portfolio's neon purple and gold light.
 */
export const buildEnvironment = (renderer: THREE.WebGLRenderer) => {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0.035, 0.03, 0.06)
  const geometry = new THREE.PlaneGeometry(1, 1)
  const materials: THREE.Material[] = []
  const panel = (
    color: THREE.ColorRepresentation,
    intensity: number,
    position: [number, number, number],
    scale: [number, number],
    rotation = 0,
  ) => {
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    })
    materials.push(material)
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(...position)
    mesh.scale.set(scale[0], scale[1], 1)
    mesh.lookAt(0, 0, 0)
    mesh.rotateZ(rotation)
    scene.add(mesh)
  }
  panel('#f5f3ff', 2.2, [0, 4.5, 8], [9, 4])
  panel('#a855f7', 6, [-5.5, 0.5, 7], [0.9, 14])
  panel('#fbd881', 4, [5, -0.5, 8], [0.6, 14])
  panel('#d387fe', 3.5, [0, -1, 9], [24, 0.35], Math.PI / 3)
  panel('#f1c36c', 2.5, [1, 2.5, 9], [24, 0.2], Math.PI / 3)
  panel('#812afa', 1.6, [0, 6, -6], [12, 4])
  panel('#473b5f', 0.6, [0, -7, 1], [16, 6])
  panel('#a855f7', 1.2, [8, 0, -2], [4, 10])
  const pmrem = new THREE.PMREMGenerator(renderer)
  const target = pmrem.fromScene(scene, 0.035)
  pmrem.dispose()
  geometry.dispose()
  materials.forEach((material) => material.dispose())
  return target
}
