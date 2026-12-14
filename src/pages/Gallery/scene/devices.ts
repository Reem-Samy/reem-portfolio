import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { ShowroomStation, StationScreen } from '../../../data/gallery/showroom'
import { screenGeometry } from '../../../utils/shapes'
import { createWatchModel, WATCH_SCREEN_Z } from '../../../utils/watchModel'
import { ScreenSurface } from './screenSurface'
import type { TextureStore } from './textures'

const ACCENT = '#ff641c'

export interface ViewTarget {
  object: THREE.Object3D
  width: number
  height: number
}

export interface DeviceBuild {
  group: THREE.Group
  surfaces: ScreenSurface[]
  width: number
  primary: ViewTarget
  views: ViewTarget[]
  update?: (delta: number, level: number, spin: boolean) => void
  dispose: () => void
}

export class DeviceKit {
  readonly aluminium = new THREE.MeshPhysicalMaterial({ color: 0x75787e, metalness: 0.9, roughness: 0.36, clearcoat: 0.2, clearcoatRoughness: 0.4 })
  readonly spaceBlack = new THREE.MeshPhysicalMaterial({ color: 0x2c2d31, metalness: 0.85, roughness: 0.38, clearcoat: 0.2 })
  readonly titanium = new THREE.MeshPhysicalMaterial({ color: 0x9b968e, metalness: 0.95, roughness: 0.3, clearcoat: 0.3, clearcoatRoughness: 0.25 })
  readonly darkMetal = new THREE.MeshPhysicalMaterial({ color: 0x17181c, metalness: 0.8, roughness: 0.34, clearcoat: 0.4 })
  readonly glass = new THREE.MeshPhysicalMaterial({ color: 0x020203, metalness: 0, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03 })
  readonly bezel = new THREE.MeshBasicMaterial({ color: 0x030304 })
  readonly keys = new THREE.MeshStandardMaterial({ color: 0x0b0b0d, roughness: 0.62, metalness: 0.05 })
  readonly well = new THREE.MeshStandardMaterial({ color: 0x1a1b1e, roughness: 0.8, metalness: 0.3 })
  readonly trackpad = new THREE.MeshPhysicalMaterial({ color: 0x6b6e74, roughness: 0.28, metalness: 0.75, clearcoat: 0.5 })
  readonly grille: THREE.MeshStandardMaterial
  readonly lens = new THREE.MeshPhysicalMaterial({ color: 0x0a0d14, metalness: 0.3, roughness: 0.05, clearcoat: 1 })
  readonly stand = new THREE.MeshStandardMaterial({ color: 0x121316, roughness: 0.5, metalness: 0.35 })
  readonly fabric = new THREE.MeshStandardMaterial({ color: 0x1b1c20, roughness: 0.95, metalness: 0 })
  readonly paper = new THREE.MeshStandardMaterial({ color: 0xece8e1, roughness: 0.92 })
  readonly strap = new THREE.MeshStandardMaterial({ color: 0x17181d, roughness: 0.82, metalness: 0.05 })
  readonly cushion = new THREE.MeshStandardMaterial({ color: 0x1d1e23, roughness: 0.95 })
  readonly accent = new THREE.MeshStandardMaterial({ color: ACCENT, emissive: ACCENT, emissiveIntensity: 0.55, roughness: 0.4, metalness: 0.3 })
  readonly keyGeometry = new RoundedBoxGeometry(1, 1, 1, 2, 0.12)
  readonly grilleTexture: THREE.CanvasTexture
  readonly placeholder: THREE.DataTexture

  constructor() {
    this.placeholder = new THREE.DataTexture(new Uint8Array([6, 6, 8, 255]), 1, 1)
    this.placeholder.needsUpdate = true
    const canvas = document.createElement('canvas')
    canvas.width = 32
    canvas.height = 32
    const context = canvas.getContext('2d')
    if (context) {
      context.fillStyle = '#7a7d83'
      context.fillRect(0, 0, 32, 32)
      context.fillStyle = '#101113'
      context.beginPath()
      context.arc(16, 16, 6, 0, Math.PI * 2)
      context.fill()
    }
    this.grilleTexture = new THREE.CanvasTexture(canvas)
    this.grilleTexture.wrapS = THREE.RepeatWrapping
    this.grilleTexture.wrapT = THREE.RepeatWrapping
    this.grilleTexture.colorSpace = THREE.SRGBColorSpace
    this.grille = new THREE.MeshStandardMaterial({ map: this.grilleTexture, roughness: 0.5, metalness: 0.6 })
  }

  dispose() {
    for (const material of [
      this.aluminium,
      this.spaceBlack,
      this.titanium,
      this.darkMetal,
      this.glass,
      this.bezel,
      this.keys,
      this.well,
      this.trackpad,
      this.grille,
      this.lens,
      this.stand,
      this.fabric,
      this.paper,
      this.strap,
      this.cushion,
      this.accent,
    ]) {
      material.dispose()
    }
    this.keyGeometry.dispose()
    this.grilleTexture.dispose()
    this.placeholder.dispose()
  }
}

const SHARED = new WeakSet<THREE.BufferGeometry>()

function disposeGroup(group: THREE.Object3D, surfaces: ScreenSurface[], extra: { dispose: () => void }[] = []) {
  group.traverse((node) => {
    if (node instanceof THREE.Mesh && !SHARED.has(node.geometry as THREE.BufferGeometry)) {
      ;(node.geometry as THREE.BufferGeometry).dispose()
    }
  })
  for (const surface of surfaces) surface.dispose()
  for (const item of extra) item.dispose()
}

function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, cast = true) {
  const node = new THREE.Mesh(geometry, material)
  node.castShadow = cast
  node.receiveShadow = true
  return node
}

function at<T extends THREE.Object3D>(node: T, x: number, y: number, z: number) {
  node.position.set(x, y, z)
  return node
}

function screenMesh(surface: ScreenSurface, width: number, height: number, radius: number) {
  const geometry = radius > 0 ? screenGeometry(width, height, radius) : new THREE.PlaneGeometry(width, height)
  const node = new THREE.Mesh(geometry, surface.material)
  node.renderOrder = 2
  return node
}

function shadowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const context = canvas.getContext('2d')
  if (context) {
    const gradient = context.createRadialGradient(64, 64, 4, 64, 64, 64)
    gradient.addColorStop(0, 'rgba(0,0,0,0.85)')
    gradient.addColorStop(0.55, 'rgba(0,0,0,0.35)')
    gradient.addColorStop(1, 'rgba(0,0,0,0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, 128, 128)
  }
  return new THREE.CanvasTexture(canvas)
}

let sharedShadow: THREE.Texture | null = null
let shadowUsers = 0

function contactShadow(width: number, depth: number, opacity = 0.75) {
  sharedShadow ??= shadowTexture()
  shadowUsers += 1
  const material = new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: sharedShadow, transparent: true, opacity, depthWrite: false })
  const node = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material)
  node.rotation.x = -Math.PI / 2
  node.position.y = 0.002
  node.renderOrder = 1
  return {
    node,
    dispose: () => {
      material.dispose()
      shadowUsers -= 1
      if (shadowUsers === 0 && sharedShadow) {
        sharedShadow.dispose()
        sharedShadow = null
      }
    },
  }
}

const KEY_ROWS: number[][] = [
  [1.45, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75],
  [2.3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.3],
  [1, 1, 1, 1.25, 5.05, 1.25, 1, 1, 1, 1],
]

function keyboard(kit: DeviceKit, width: number, depth: number, y: number, z: number) {
  const total = KEY_ROWS.reduce((sum, row) => sum + row.length, 0)
  const keys = new THREE.InstancedMesh(kit.keyGeometry, kit.keys, total)
  const gap = width * 0.012
  const rowWeights = KEY_ROWS.map((_, index) => (index === 0 ? 0.62 : 1))
  const weightSum = rowWeights.reduce((sum, value) => sum + value, 0)
  const rowSpace = depth - gap * (KEY_ROWS.length - 1)
  const matrix = new THREE.Matrix4()
  const rotation = new THREE.Quaternion()
  let cursorZ = z - depth / 2
  let index = 0
  KEY_ROWS.forEach((row, rowIndex) => {
    const rowDepth = (rowSpace * rowWeights[rowIndex]) / weightSum
    const units = row.reduce((sum, value) => sum + value, 0)
    const unit = (width - gap * (row.length - 1)) / units
    let cursorX = -width / 2
    for (const size of row) {
      const keyWidth = unit * size
      matrix.compose(
        new THREE.Vector3(cursorX + keyWidth / 2, y, cursorZ + rowDepth / 2),
        rotation,
        new THREE.Vector3(keyWidth, 0.008, rowDepth),
      )
      keys.setMatrixAt(index, matrix)
      index += 1
      cursorX += keyWidth + gap
    }
    cursorZ += rowDepth + gap
  })
  keys.receiveShadow = true
  SHARED.add(kit.keyGeometry)
  return keys
}

function buildLaptop(kit: DeviceKit, store: TextureStore, station: ShowroomStation): DeviceBuild {
  const group = new THREE.Group()
  const width = 1.36
  const depth = 0.95
  const baseHeight = 0.032
  const screenWidth = 1.26
  const screenHeight = screenWidth / station.ratio
  const sideBezel = (width - screenWidth) / 2
  const lidHeight = screenHeight + sideBezel * 2.4
  const lidThickness = 0.016

  group.add(at(mesh(new RoundedBoxGeometry(width, baseHeight, depth, 4, 0.014), kit.aluminium), 0, baseHeight / 2, 0))

  const wellWidth = width * 0.75
  const wellDepth = depth * 0.43
  const wellZ = -depth / 2 + 0.075 + wellDepth / 2
  const well = mesh(new THREE.PlaneGeometry(wellWidth + 0.02, wellDepth + 0.02), kit.well, false)
  well.rotation.x = -Math.PI / 2
  well.position.set(0, baseHeight + 0.0006, wellZ)
  group.add(well)
  group.add(keyboard(kit, wellWidth, wellDepth, baseHeight + 0.004, wellZ))

  const grilleWidth = (width - wellWidth) / 2 - 0.06
  for (const side of [-1, 1]) {
    const geometry = new THREE.PlaneGeometry(grilleWidth, wellDepth)
    const grille = mesh(geometry, kit.grille, false)
    grille.rotation.x = -Math.PI / 2
    grille.position.set(side * (wellWidth / 2 + 0.03 + grilleWidth / 2), baseHeight + 0.0006, wellZ)
    kit.grilleTexture.repeat.set(grilleWidth / 0.012, wellDepth / 0.012)
    group.add(grille)
  }

  const padDepth = depth * 0.33
  const pad = mesh(new RoundedBoxGeometry(width * 0.44, 0.002, padDepth, 2, 0.001), kit.trackpad, false)
  pad.position.set(0, baseHeight + 0.0004, depth / 2 - 0.04 - padDepth / 2)
  group.add(pad)

  const notch = mesh(new RoundedBoxGeometry(0.16, 0.014, 0.03, 2, 0.006), kit.well, false)
  notch.position.set(0, baseHeight - 0.004, depth / 2 - 0.004)
  group.add(notch)

  const hinge = mesh(new THREE.CylinderGeometry(0.016, 0.016, width * 0.8, 24), kit.spaceBlack)
  hinge.rotation.z = Math.PI / 2
  hinge.position.set(0, baseHeight + 0.002, -depth / 2 + 0.018)
  group.add(hinge)

  const lid = new THREE.Group()
  lid.position.set(0, baseHeight, -depth / 2 + 0.012)
  lid.rotation.x = -0.2
  group.add(lid)
  lid.add(at(mesh(new RoundedBoxGeometry(width, lidHeight, lidThickness, 4, 0.007), kit.aluminium), 0, lidHeight / 2, -lidThickness / 2))
  const bezel = mesh(screenGeometry(width - 0.012, lidHeight - 0.012, 0.03), kit.bezel, false)
  bezel.position.set(0, lidHeight / 2, 0.0006)
  lid.add(bezel)

  const surface = new ScreenSurface(store, station.screens, station.ratio, kit.placeholder)
  const screen = screenMesh(surface, screenWidth, screenHeight, 0.008)
  screen.position.set(0, sideBezel * 1.15 + screenHeight / 2, 0.0014)
  lid.add(screen)
  const lens = mesh(new THREE.CircleGeometry(0.0065, 20), kit.lens, false)
  lens.position.set(0, lidHeight - sideBezel * 0.62, 0.0012)
  lid.add(lens)

  const shadow = contactShadow(width * 1.35, depth * 1.5)
  group.add(shadow.node)

  return {
    group,
    surfaces: [surface],
    width,
    primary: { object: screen, width: screenWidth, height: screenHeight },
    views: [],
    dispose: () => disposeGroup(group, [surface], [shadow]),
  }
}

function buildStand(kit: DeviceKit, width: number, depth: number, lean: number, height: number) {
  const stand = new THREE.Group()
  stand.add(at(mesh(new RoundedBoxGeometry(width, 0.024, depth, 3, 0.01), kit.stand), 0, 0.012, 0))
  const lip = mesh(new RoundedBoxGeometry(width, 0.05, 0.03, 3, 0.012), kit.stand)
  lip.position.set(0, 0.035, depth / 2 - 0.05)
  stand.add(lip)
  const back = mesh(new RoundedBoxGeometry(width * 0.32, height, 0.018, 3, 0.008), kit.stand)
  back.position.set(0, (height / 2) * Math.cos(lean), depth / 2 - 0.11 - (height / 2) * Math.sin(lean))
  back.rotation.x = -lean
  stand.add(back)
  return stand
}

type SlabKind = 'phone' | 'landscape' | 'tablet'

interface SlabSpec {
  screenWidth: number
  bezel: number
  endBezel: number
  radius: number
  thickness: number
  lean: number
  standDepth: number
}

const SLABS: Record<SlabKind, SlabSpec> = {
  phone: { screenWidth: 0.3, bezel: 0.011, endBezel: 0.011, radius: 0.04, thickness: 0.026, lean: 0.2, standDepth: 0.26 },
  landscape: { screenWidth: 0.66, bezel: 0.011, endBezel: 0.024, radius: 0.044, thickness: 0.026, lean: 0.22, standDepth: 0.3 },
  tablet: { screenWidth: 1.02, bezel: 0.028, endBezel: 0.028, radius: 0.04, thickness: 0.02, lean: 0.3, standDepth: 0.4 },
}

function phoneDetails(kit: DeviceKit, device: THREE.Group, spec: SlabSpec, bodyWidth: number, bodyHeight: number, screenHeight: number, landscape: boolean) {
  const front = spec.thickness / 2
  const pill = landscape
    ? new RoundedBoxGeometry(0.009, 0.09, 0.001, 2, 0.0044)
    : new RoundedBoxGeometry(0.094, 0.026, 0.001, 2, 0.0125)
  const island = mesh(pill, kit.bezel, false)
  if (landscape) island.position.set(-bodyWidth / 2 + spec.endBezel * 0.55, bodyHeight / 2, front + 0.0022)
  else island.position.set(0, bodyHeight / 2 + screenHeight / 2 - 0.022, front + 0.0022)
  island.renderOrder = 3
  device.add(island)

  const bump = new THREE.Group()
  const bumpSize = 0.15
  bump.add(at(mesh(new RoundedBoxGeometry(bumpSize, bumpSize, 0.008, 3, 0.026), kit.titanium), 0, 0, 0))
  for (const [x, y] of [
    [-0.035, 0.035],
    [-0.035, -0.035],
    [0.035, 0],
  ] as const) {
    const ring = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 28), kit.spaceBlack)
    ring.rotation.x = Math.PI / 2
    ring.position.set(x, y, -0.004)
    bump.add(ring)
    const glass = mesh(new THREE.CircleGeometry(0.022, 28), kit.lens, false)
    glass.position.set(x, y, -0.0105)
    glass.rotation.y = Math.PI
    bump.add(glass)
  }
  if (landscape) bump.position.set(-bodyWidth / 2 + 0.11, bodyHeight - 0.09, -front - 0.004)
  else bump.position.set(-bodyWidth / 2 + 0.09, bodyHeight - 0.09, -front - 0.004)
  bump.scale.setScalar(0.85)
  device.add(bump)
}

function buildMagicKeyboard(kit: DeviceKit, bodyWidth: number) {
  const dock = new THREE.Group()
  const width = bodyWidth * 1.02
  const depth = 0.56
  dock.add(at(mesh(new RoundedBoxGeometry(width, 0.022, depth, 3, 0.01), kit.fabric), 0, 0.011, 0))
  dock.add(keyboard(kit, width * 0.82, depth * 0.5, 0.025, -depth / 2 + 0.06 + depth * 0.25))
  const pad = mesh(new RoundedBoxGeometry(width * 0.36, 0.002, depth * 0.3, 2, 0.001), kit.well, false)
  pad.position.set(0, 0.0225, depth / 2 - 0.035 - depth * 0.15)
  dock.add(pad)
  const hinge = mesh(new THREE.CylinderGeometry(0.014, 0.014, width * 0.96, 20), kit.fabric)
  hinge.rotation.z = Math.PI / 2
  hinge.position.set(0, 0.024, -depth / 2 + 0.012)
  dock.add(hinge)
  return { dock, depth }
}

function buildSlab(kit: DeviceKit, store: TextureStore, station: ShowroomStation, kind: SlabKind): DeviceBuild {
  const group = new THREE.Group()
  const spec = SLABS[kind]
  const { screenWidth, bezel, endBezel, radius, thickness } = spec
  const screenHeight = screenWidth / station.ratio
  const bodyWidth = screenWidth + endBezel * 2
  const bodyHeight = screenHeight + bezel * 2
  const extras: { dispose: () => void }[] = []

  const device = new THREE.Group()
  if (kind === 'tablet') {
    const { dock, depth } = buildMagicKeyboard(kit, bodyWidth)
    dock.position.z = 0.12
    group.add(dock)
    const panelAngle = 0.2
    const lean = 0.42
    const lift = 0.11
    const attach = bodyHeight * 0.55
    const hingeZ = 0.12 - depth / 2 + 0.012
    const length = (lift - 0.024 + attach * Math.cos(lean)) / Math.cos(panelAngle)
    const panel = mesh(new RoundedBoxGeometry(bodyWidth * 0.96, length, 0.01, 3, 0.005), kit.fabric)
    panel.position.set(0, 0.024 + (length / 2) * Math.cos(panelAngle), hingeZ - (length / 2) * Math.sin(panelAngle) - thickness / 2 - 0.006)
    panel.rotation.x = -panelAngle
    group.add(panel)
    device.position.set(0, lift, hingeZ - length * Math.sin(panelAngle) + attach * Math.sin(lean))
    device.rotation.x = -lean
  } else {
    group.add(buildStand(kit, Math.max(0.34, bodyWidth * 0.62), spec.standDepth, spec.lean, bodyHeight * 0.62))
    device.position.set(0, 0.03, spec.standDepth / 2 - 0.068)
    device.rotation.x = -spec.lean
  }
  group.add(device)

  const frame = kind === 'tablet' ? kit.spaceBlack : kit.titanium
  const corner = Math.min(radius + Math.max(bezel, endBezel) * 0.6, thickness / 2)
  const body = mesh(new RoundedBoxGeometry(bodyWidth, bodyHeight, thickness, 4, corner), frame)
  body.position.set(0, bodyHeight / 2, 0)
  device.add(body)
  const glassFront = mesh(screenGeometry(bodyWidth - 0.004, bodyHeight - 0.004, radius + Math.max(bezel, endBezel) * 0.85), kit.bezel, false)
  glassFront.position.set(0, bodyHeight / 2, thickness / 2 + 0.0006)
  device.add(glassFront)

  const surface = new ScreenSurface(store, station.screens, station.ratio, kit.placeholder)
  const screen = screenMesh(surface, screenWidth, screenHeight, radius)
  screen.position.set(0, bodyHeight / 2, thickness / 2 + 0.0014)
  device.add(screen)

  if (kind === 'tablet') {
    const lens = mesh(new THREE.CircleGeometry(0.0055, 20), kit.lens, false)
    lens.position.set(0, bodyHeight - bezel / 2, thickness / 2 + 0.0012)
    device.add(lens)
  } else {
    phoneDetails(kit, device, spec, bodyWidth, bodyHeight, screenHeight, kind === 'landscape')
  }

  const shadow = contactShadow(bodyWidth * 1.5, kind === 'tablet' ? 1 : spec.standDepth * 2.2)
  if (kind === 'tablet') shadow.node.position.z = 0.1
  group.add(shadow.node)
  extras.push(shadow)

  return {
    group,
    surfaces: [surface],
    width: Math.max(bodyWidth, 0.5),
    primary: { object: screen, width: screenWidth, height: screenHeight },
    views: [],
    dispose: () => disposeGroup(group, [surface], extras),
  }
}

function buildWatch(kit: DeviceKit, store: TextureStore, station: ShowroomStation): DeviceBuild {
  const group = new THREE.Group()
  const scale = 0.26
  const screenWidth = 0.82
  const screenHeight = screenWidth / station.ratio

  const plinth = mesh(new RoundedBoxGeometry(0.5, 0.05, 0.42, 3, 0.012), kit.stand)
  plinth.position.y = 0.025
  group.add(plinth)
  const pillow = mesh(new THREE.CapsuleGeometry(0.075, 0.2, 8, 24), kit.cushion)
  pillow.rotation.z = Math.PI / 2
  pillow.position.set(0, 0.05 + 0.2, -0.07)
  group.add(pillow)
  const pillowRest = mesh(new RoundedBoxGeometry(0.2, 0.13, 0.08, 3, 0.02), kit.stand)
  pillowRest.position.set(0, 0.05 + 0.065, -0.07)
  group.add(pillowRest)

  const watch = new THREE.Group()
  watch.scale.setScalar(scale)
  watch.position.set(0, 0.05 + 0.2, 0.02)
  watch.rotation.x = -0.18
  group.add(watch)

  const model = createWatchModel('resting', 16)
  watch.add(model.group)

  const surface = new ScreenSurface(store, station.screens, station.ratio, kit.placeholder)
  const screen = screenMesh(surface, screenWidth, screenHeight, 0.07)
  screen.position.z = WATCH_SCREEN_Z
  watch.add(screen)

  const shadow = contactShadow(0.8, 0.7)
  group.add(shadow.node)

  return {
    group,
    surfaces: [surface],
    width: 0.5,
    primary: { object: screen, width: screenWidth * scale, height: screenHeight * scale },
    views: [],
    dispose: () => disposeGroup(group, [surface], [shadow, model]),
  }
}

function buildCockpit(kit: DeviceKit, store: TextureStore, station: ShowroomStation): DeviceBuild {
  const group = new THREE.Group()
  const first = station.screens[0]
  const clusterRatio = first.image.width / first.image.height
  const centerRatio = first.secondary ? first.secondary.width / first.secondary.height : clusterRatio
  const clusterWidth = 0.96
  const centerWidth = 1
  const clusterHeight = clusterWidth / clusterRatio
  const centerHeight = centerWidth / centerRatio
  const panelHeight = Math.max(clusterHeight, centerHeight) + 0.07

  const base = mesh(new RoundedBoxGeometry(2.3, 0.09, 0.62, 4, 0.03), kit.stand)
  base.position.set(0.05, 0.045, -0.05)
  group.add(base)

  const bridge = new THREE.Group()
  bridge.position.set(0, 0.09 + 0.28, -0.18)
  bridge.rotation.x = -0.12
  group.add(bridge)
  for (const x of [-0.55, 0.62]) {
    const post = mesh(new RoundedBoxGeometry(0.06, 0.3, 0.05, 3, 0.015), kit.darkMetal)
    post.position.set(x, 0.09 + 0.14, -0.2)
    group.add(post)
  }

  const left = new THREE.Group()
  left.position.set(-0.5, 0, 0)
  left.rotation.y = 0.08
  bridge.add(left)
  const right = new THREE.Group()
  right.position.set(0.53, 0, 0.04)
  right.rotation.y = -0.16
  bridge.add(right)

  const panelGeometry = (width: number) => new RoundedBoxGeometry(width + 0.06, panelHeight, 0.035, 3, 0.014)
  left.add(at(mesh(panelGeometry(clusterWidth), kit.darkMetal), 0, 0, -0.018))
  right.add(at(mesh(panelGeometry(centerWidth), kit.darkMetal), 0, 0, -0.018))
  const leftGlass = mesh(new THREE.PlaneGeometry(clusterWidth + 0.05, panelHeight - 0.01), kit.glass, false)
  leftGlass.position.z = 0.0008
  left.add(leftGlass)
  const rightGlass = mesh(new THREE.PlaneGeometry(centerWidth + 0.05, panelHeight - 0.01), kit.glass, false)
  rightGlass.position.z = 0.0008
  right.add(rightGlass)

  const cluster = new ScreenSurface(store, station.screens, clusterRatio, kit.placeholder)
  const center = new ScreenSurface(store, station.screens, centerRatio, kit.placeholder, (screen: StationScreen) => screen.secondary ?? screen.image)
  const clusterMesh = screenMesh(cluster, clusterWidth, clusterHeight, 0.012)
  clusterMesh.position.z = 0.0016
  left.add(clusterMesh)
  const centerMesh = screenMesh(center, centerWidth, centerHeight, 0.012)
  centerMesh.position.z = 0.0016
  right.add(centerMesh)

  const wheel = new THREE.Group()
  wheel.position.set(-0.5, 0.09 + 0.13, 0.46)
  wheel.rotation.x = -0.95
  wheel.scale.setScalar(0.82)
  group.add(wheel)
  wheel.add(mesh(new THREE.TorusGeometry(0.27, 0.028, 16, 64), kit.strap))
  const hub = mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.05, 32), kit.darkMetal)
  hub.rotation.x = Math.PI / 2
  wheel.add(hub)
  for (const angle of [Math.PI / 2 + 0.3, Math.PI / 2 - 0.3 + Math.PI, -Math.PI / 2]) {
    const spoke = mesh(new RoundedBoxGeometry(0.2, 0.032, 0.022, 2, 0.01), kit.darkMetal)
    spoke.position.set(Math.cos(angle) * 0.17, Math.sin(angle) * 0.17, 0)
    spoke.rotation.z = angle
    wheel.add(spoke)
  }
  const column = mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.32, 16), kit.darkMetal)
  column.position.set(-0.5, 0.09 + 0.07, 0.3)
  column.rotation.x = 1.1
  group.add(column)

  const shadow = contactShadow(2.7, 1.3, 0.7)
  group.add(shadow.node)

  return {
    group,
    surfaces: [cluster, center],
    width: 2.3,
    primary: { object: bridge, width: 2.1, height: panelHeight },
    views: [],
    dispose: () => disposeGroup(group, [cluster, center], [shadow]),
  }
}

function buildPrints(kit: DeviceKit, store: TextureStore, station: ShowroomStation): DeviceBuild {
  const group = new THREE.Group()
  const surfaces: ScreenSurface[] = []
  const views: ViewTarget[] = []
  const border = 0.014

  const print = (screen: StationScreen, width: number) => {
    const ratio = screen.image.width / screen.image.height
    const height = width / ratio
    const holder = new THREE.Group()
    const card = mesh(new THREE.BoxGeometry(width + border * 2, height + border * 2, 0.006), kit.paper)
    holder.add(card)
    const surface = new ScreenSurface(store, [screen], ratio, kit.placeholder)
    surfaces.push(surface)
    const face = screenMesh(surface, width, height, 0)
    face.position.z = 0.0032
    holder.add(face)
    views.push({ object: face, width, height })
    return { holder, height }
  }

  const easel = (x: number, z: number, turn: number, screen: StationScreen, width: number) => {
    const { holder, height } = print(screen, width)
    const stand = new THREE.Group()
    stand.position.set(x, 0, z)
    stand.rotation.y = turn
    group.add(stand)
    const lean = 0.16
    holder.rotation.x = -lean
    holder.position.set(0, 0.05 + (height / 2 + border) * Math.cos(lean), 0.01)
    stand.add(holder)
    const ledge = mesh(new RoundedBoxGeometry(width * 0.9, 0.025, 0.07, 2, 0.008), kit.stand)
    ledge.position.set(0, 0.04, 0.02)
    stand.add(ledge)
    for (const side of [-1, 1]) {
      const leg = mesh(new RoundedBoxGeometry(0.018, height * 0.95, 0.018, 2, 0.006), kit.stand)
      leg.position.set(side * width * 0.32, (height * 0.95) / 2, -0.06 - height * 0.2)
      leg.rotation.x = 0.22
      stand.add(leg)
    }
  }

  const [billboard, posterA, posterB, ...flat] = station.screens
  if (billboard) easel(0, -0.25, 0, billboard, 1.02)
  if (posterA) easel(-1.02, -0.12, 0.28, posterA, 0.48)
  if (posterB) easel(1.02, -0.12, -0.28, posterB, 0.48)

  const spread = flat.length
  flat.forEach((screen, index) => {
    const { holder } = print(screen, 0.4)
    const t = spread > 1 ? index / (spread - 1) : 0.5
    const x = THREE.MathUtils.lerp(-1.2, 1.2, t)
    const z = 0.48 + Math.sin(t * Math.PI) * 0.16 + (index % 2) * 0.06
    holder.rotation.set(-Math.PI / 2, 0, THREE.MathUtils.lerp(0.22, -0.22, t) + (index % 2 ? 0.05 : -0.04))
    holder.position.set(x, 0.004 + index * 0.0006, z)
    group.add(holder)
  })

  const shadow = contactShadow(3.1, 1.5, 0.55)
  group.add(shadow.node)

  return {
    group,
    surfaces,
    width: 2.6,
    primary: views[0] ?? { object: group, width: 2.6, height: 0.8 },
    views,
    dispose: () => disposeGroup(group, surfaces, [shadow]),
  }
}

function buildModelPlinth(kit: DeviceKit): DeviceBuild {
  const group = new THREE.Group()
  const plinth = mesh(new THREE.CylinderGeometry(0.62, 0.64, 0.05, 64), kit.stand)
  plinth.position.y = 0.025
  group.add(plinth)
  const ring = mesh(new THREE.TorusGeometry(0.625, 0.0045, 8, 96), kit.accent, false)
  ring.rotation.x = Math.PI / 2
  ring.position.y = 0.05
  group.add(ring)
  const turntable = new THREE.Group()
  turntable.position.y = 0.05
  turntable.name = 'turntable'
  group.add(turntable)
  const shadow = contactShadow(1.6, 1.6, 0.6)
  group.add(shadow.node)
  const target = new THREE.Object3D()
  target.position.set(0, 0.45, 0)
  group.add(target)
  return {
    group,
    surfaces: [],
    width: 1.3,
    primary: { object: target, width: 1.25, height: 0.9 },
    views: [],
    update: (delta, level, spin) => {
      if (spin) turntable.rotation.y += delta * 0.32 * Math.max(0.15, level)
    },
    dispose: () => disposeGroup(group, [], [shadow]),
  }
}

function cardTexture(title: string, category: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 600
  canvas.height = 1280
  const context = canvas.getContext('2d')
  if (context) {
    const gradient = context.createLinearGradient(0, 0, 0, 1280)
    gradient.addColorStop(0, '#15161b')
    gradient.addColorStop(1, '#0b0c10')
    context.fillStyle = gradient
    context.fillRect(0, 0, 600, 1280)
    context.textAlign = 'center'
    context.strokeStyle = ACCENT
    context.lineWidth = 4
    context.font = '700 360px "Space Grotesk", sans-serif'
    context.strokeText(title.charAt(0).toUpperCase(), 300, 640)
    context.fillStyle = '#f4f2ee'
    context.font = '700 64px "Space Grotesk", sans-serif'
    context.fillText(title.split(' ')[0].toUpperCase(), 300, 820)
    context.fillStyle = '#9a9ba3'
    context.font = '500 26px "Montserrat", sans-serif'
    context.fillText(category, 300, 880)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function buildCard(kit: DeviceKit, store: TextureStore, station: ShowroomStation): DeviceBuild {
  const build = buildSlab(kit, store, { ...station, screens: [] }, 'phone')
  const texture = cardTexture(station.title, station.category)
  const material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false, fog: false })
  const screen = build.primary.object as THREE.Mesh
  screen.material = material
  const dispose = build.dispose
  return {
    ...build,
    surfaces: [],
    dispose: () => {
      dispose()
      texture.dispose()
      material.dispose()
    },
  }
}

export function buildDevice(kit: DeviceKit, store: TextureStore, station: ShowroomStation): DeviceBuild {
  switch (station.device) {
    case 'laptop':
      return buildLaptop(kit, store, station)
    case 'tablet':
      return buildSlab(kit, store, station, 'tablet')
    case 'phone':
      return buildSlab(kit, store, station, 'phone')
    case 'landscape':
      return buildSlab(kit, store, station, 'landscape')
    case 'watch':
      return buildWatch(kit, store, station)
    case 'cockpit':
      return buildCockpit(kit, store, station)
    case 'prints':
      return buildPrints(kit, store, station)
    case 'model':
      return buildModelPlinth(kit)
    case 'card':
      return buildCard(kit, store, station)
  }
}
