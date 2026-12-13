import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { ShowroomStation, StationScreen } from '../../../data/gallery/showroom'
import { roundedRect, screenGeometry, strapGeometry } from '../../../utils/shapes'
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
  readonly aluminium = new THREE.MeshPhysicalMaterial({ color: 0x3b3d43, metalness: 0.82, roughness: 0.32, clearcoat: 0.25 })
  readonly darkMetal = new THREE.MeshPhysicalMaterial({ color: 0x17181c, metalness: 0.8, roughness: 0.34, clearcoat: 0.4 })
  readonly glass = new THREE.MeshPhysicalMaterial({ color: 0x030304, metalness: 0, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04 })
  readonly keys = new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.72, metalness: 0.1 })
  readonly well = new THREE.MeshStandardMaterial({ color: 0x08090b, roughness: 0.88 })
  readonly trackpad = new THREE.MeshStandardMaterial({ color: 0x2f3136, roughness: 0.42, metalness: 0.65 })
  readonly stand = new THREE.MeshStandardMaterial({ color: 0x121316, roughness: 0.5, metalness: 0.35 })
  readonly paper = new THREE.MeshStandardMaterial({ color: 0xece8e1, roughness: 0.92 })
  readonly strap = new THREE.MeshStandardMaterial({ color: 0x17181d, roughness: 0.82, metalness: 0.05 })
  readonly cushion = new THREE.MeshStandardMaterial({ color: 0x1d1e23, roughness: 0.95 })
  readonly accent = new THREE.MeshStandardMaterial({ color: ACCENT, emissive: ACCENT, emissiveIntensity: 0.55, roughness: 0.4, metalness: 0.3 })
  readonly keyGeometry = new RoundedBoxGeometry(0.068, 0.012, 0.066, 2, 0.008)
  readonly placeholder: THREE.DataTexture

  constructor() {
    this.placeholder = new THREE.DataTexture(new Uint8Array([6, 6, 8, 255]), 1, 1)
    this.placeholder.needsUpdate = true
  }

  dispose() {
    for (const material of [this.aluminium, this.darkMetal, this.glass, this.keys, this.well, this.trackpad, this.stand, this.paper, this.strap, this.cushion, this.accent]) {
      material.dispose()
    }
    this.keyGeometry.dispose()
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

function buildLaptop(kit: DeviceKit, store: TextureStore, station: ShowroomStation): DeviceBuild {
  const group = new THREE.Group()
  const width = 1.36
  const depth = 0.94
  const baseHeight = 0.045
  const screenWidth = 1.22
  const screenHeight = screenWidth / station.ratio
  const lidHeight = screenHeight + 0.115
  const lidThickness = 0.022

  group.add(at(mesh(new RoundedBoxGeometry(width, baseHeight, depth, 3, 0.018), kit.aluminium), 0, baseHeight / 2, 0))

  const well = mesh(new THREE.PlaneGeometry(width - 0.12, 0.5), kit.well, false)
  well.rotation.x = -Math.PI / 2
  well.position.set(0, baseHeight + 0.0006, -0.13)
  group.add(well)

  const columns = 13
  const rows = 5
  const pitch = 0.084
  const keys = new THREE.InstancedMesh(kit.keyGeometry, kit.keys, columns * rows)
  const matrix = new THREE.Matrix4()
  let key = 0
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const isSpaceRow = row === rows - 1
      if (isSpaceRow && column >= 4 && column <= 9) {
        if (column !== 4) continue
        matrix.compose(
          new THREE.Vector3(0, baseHeight + 0.006, -0.13 - 0.2 + row * pitch),
          new THREE.Quaternion(),
          new THREE.Vector3(6.1, 1, 1),
        )
      } else {
        matrix.makeTranslation((column - (columns - 1) / 2) * pitch, baseHeight + 0.006, -0.13 - 0.2 + row * pitch)
      }
      keys.setMatrixAt(key, matrix)
      key += 1
    }
  }
  keys.count = key
  keys.receiveShadow = true
  SHARED.add(kit.keyGeometry)
  group.add(keys)

  const pad = mesh(new THREE.PlaneGeometry(0.5, 0.26), kit.trackpad, false)
  pad.rotation.x = -Math.PI / 2
  pad.position.set(0, baseHeight + 0.0006, 0.3)
  group.add(pad)

  const hinge = mesh(new THREE.CylinderGeometry(0.022, 0.022, width - 0.34, 24), kit.darkMetal)
  hinge.rotation.z = Math.PI / 2
  hinge.position.set(0, baseHeight + 0.004, -depth / 2 + 0.02)
  group.add(hinge)

  const lid = new THREE.Group()
  lid.position.set(0, baseHeight, -depth / 2 + 0.012)
  lid.rotation.x = -0.2
  group.add(lid)
  lid.add(at(mesh(new RoundedBoxGeometry(width, lidHeight, lidThickness, 3, 0.01), kit.aluminium), 0, lidHeight / 2, -lidThickness / 2))
  const bezel = mesh(new THREE.PlaneGeometry(width - 0.028, lidHeight - 0.028), kit.glass, false)
  bezel.position.set(0, lidHeight / 2, 0.0008)
  lid.add(bezel)

  const surface = new ScreenSurface(store, station.screens, station.ratio, kit.placeholder)
  const screen = screenMesh(surface, screenWidth, screenHeight, 0)
  screen.position.set(0, 0.07 + screenHeight / 2, 0.0016)
  lid.add(screen)
  const lens = mesh(new THREE.CircleGeometry(0.008, 16), kit.darkMetal, false)
  lens.position.set(0, lidHeight - 0.024, 0.0012)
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

function buildSlab(
  kit: DeviceKit,
  store: TextureStore,
  station: ShowroomStation,
  options: { screenWidth: number; bezel: number; radius: number; thickness: number; lean: number; standDepth: number },
): DeviceBuild {
  const group = new THREE.Group()
  const { screenWidth, bezel, radius, thickness, lean } = options
  const screenHeight = screenWidth / station.ratio
  const bodyWidth = screenWidth + bezel * 2
  const bodyHeight = screenHeight + bezel * 2

  group.add(buildStand(kit, Math.max(0.34, bodyWidth * 0.62), options.standDepth, lean, bodyHeight * 0.62))

  const device = new THREE.Group()
  device.position.set(0, 0.03, options.standDepth / 2 - 0.068)
  device.rotation.x = -lean
  group.add(device)
  const body = mesh(new RoundedBoxGeometry(bodyWidth, bodyHeight, thickness, 4, Math.min(radius + bezel * 0.6, thickness / 2)), kit.darkMetal)
  body.position.set(0, bodyHeight / 2, 0)
  device.add(body)
  const glassFront = mesh(screenGeometry(bodyWidth - 0.006, bodyHeight - 0.006, radius + bezel * 0.8), kit.glass, false)
  glassFront.position.set(0, bodyHeight / 2, thickness / 2 + 0.0006)
  device.add(glassFront)

  const surface = new ScreenSurface(store, station.screens, station.ratio, kit.placeholder)
  const screen = screenMesh(surface, screenWidth, screenHeight, radius)
  screen.position.set(0, bodyHeight / 2, thickness / 2 + 0.0014)
  device.add(screen)

  const shadow = contactShadow(bodyWidth * 1.5, options.standDepth * 2.2)
  group.add(shadow.node)

  return {
    group,
    surfaces: [surface],
    width: Math.max(bodyWidth, 0.5),
    primary: { object: screen, width: screenWidth, height: screenHeight },
    views: [],
    dispose: () => disposeGroup(group, [surface], [shadow]),
  }
}

function buildWatch(kit: DeviceKit, store: TextureStore, station: ShowroomStation): DeviceBuild {
  const group = new THREE.Group()
  const scale = 0.26
  const caseWidth = 1
  const caseHeight = caseWidth + 0.17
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

  const caseGeometry = new THREE.ExtrudeGeometry(roundedRect(caseWidth - 0.08, caseHeight - 0.08, 0.2), {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.04,
    bevelSegments: 6,
    curveSegments: 20,
  })
  caseGeometry.translate(0, 0, -0.2)
  watch.add(mesh(caseGeometry, kit.darkMetal))
  const glassGeometry = new THREE.ExtrudeGeometry(roundedRect(caseWidth - 0.1, caseHeight - 0.1, 0.19), {
    depth: 0.01,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 4,
    curveSegments: 20,
  })
  glassGeometry.translate(0, 0, 0.04)
  watch.add(mesh(glassGeometry, kit.glass, false))

  const surface = new ScreenSurface(store, station.screens, station.ratio, kit.placeholder)
  const screen = screenMesh(surface, screenWidth, screenHeight, 0.07)
  screen.position.z = 0.088
  watch.add(screen)

  const crown = mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.12, 32), kit.darkMetal)
  crown.rotation.z = Math.PI / 2
  crown.position.set(caseWidth / 2 + 0.04, 0.2, -0.08)
  watch.add(crown)
  const ring = mesh(new THREE.TorusGeometry(0.086, 0.012, 10, 32), kit.accent, false)
  ring.rotation.y = Math.PI / 2
  ring.position.set(caseWidth / 2 + 0.1, 0.2, -0.08)
  watch.add(ring)
  const button = mesh(new RoundedBoxGeometry(0.05, 0.26, 0.09, 3, 0.02), kit.darkMetal)
  button.position.set(caseWidth / 2 + 0.005, -0.16, -0.08)
  watch.add(button)

  const upper = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, caseHeight / 2 - 0.12, -0.1),
    new THREE.Vector3(0, caseHeight / 2 + 0.18, -0.2),
    new THREE.Vector3(0, caseHeight / 2 + 0.36, -0.5),
    new THREE.Vector3(0, caseHeight / 2 + 0.34, -0.85),
    new THREE.Vector3(0, caseHeight / 2 + 0.12, -1.05),
  ])
  const lower = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -caseHeight / 2 + 0.12, -0.1),
    new THREE.Vector3(0, -caseHeight / 2 - 0.12, -0.24),
    new THREE.Vector3(0, -caseHeight / 2 - 0.2, -0.55),
    new THREE.Vector3(0, -caseHeight / 2 - 0.12, -0.88),
    new THREE.Vector3(0, -caseHeight / 2 + 0.08, -1.05),
  ])
  watch.add(mesh(strapGeometry(upper, caseWidth * 0.8, 0.07, 40), kit.strap))
  watch.add(mesh(strapGeometry(lower, caseWidth * 0.8, 0.07, 40), kit.strap))

  const shadow = contactShadow(0.8, 0.7)
  group.add(shadow.node)

  return {
    group,
    surfaces: [surface],
    width: 0.5,
    primary: { object: screen, width: screenWidth * scale, height: screenHeight * scale },
    views: [],
    dispose: () => disposeGroup(group, [surface], [shadow]),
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
  const build = buildSlab(kit, store, { ...station, screens: [] }, { screenWidth: 0.3, bezel: 0.016, radius: 0.034, thickness: 0.03, lean: 0.2, standDepth: 0.26 })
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
      return buildSlab(kit, store, station, { screenWidth: 1.02, bezel: 0.05, radius: 0.03, thickness: 0.026, lean: 0.3, standDepth: 0.4 })
    case 'phone':
      return buildSlab(kit, store, station, { screenWidth: 0.3, bezel: 0.016, radius: 0.034, thickness: 0.03, lean: 0.2, standDepth: 0.26 })
    case 'landscape':
      return buildSlab(kit, store, station, { screenWidth: 0.68, bezel: 0.018, radius: 0.04, thickness: 0.03, lean: 0.22, standDepth: 0.3 })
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
