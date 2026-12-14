import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { createDecor, createTableMaterial, type DecorSlot } from './decor'

export const ACCENT = new THREE.Color('#ff641c')
export const TABLE_FRONT = 1.3
export const TABLE_BACK = -1.3
export const FLOOR_Y = -3
export const CEILING_Y = 6.4
export const BACK_WALL_Z = -5.5

const CONE_VERTEX = `
varying float vHeight;
varying vec3 vNormalView;
varying vec3 vViewPosition;
void main() {
  vHeight = uv.y;
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  vViewPosition = -view.xyz;
  vNormalView = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * view;
}
`

const CONE_FRAGMENT = `
uniform vec3 color;
uniform float strength;
varying float vHeight;
varying vec3 vNormalView;
varying vec3 vViewPosition;
void main() {
  float facing = abs(dot(normalize(vNormalView), normalize(vViewPosition)));
  float edge = pow(facing, 1.6);
  float fade = smoothstep(0.0, 0.55, vHeight) * (1.0 - smoothstep(0.92, 1.0, vHeight));
  gl_FragColor = vec4(color * strength * edge * fade, 1.0);
}
`

function radialTexture(stops: [number, string][]) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const context = canvas.getContext('2d')
  if (context) {
    const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128)
    for (const [offset, color] of stops) gradient.addColorStop(offset, color)
    context.fillStyle = gradient
    context.fillRect(0, 0, 256, 256)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function washCanvas() {
  const canvas = document.createElement('canvas')
  canvas.width = 16
  canvas.height = 256
  const context = canvas.getContext('2d')
  if (context) {
    const gradient = context.createLinearGradient(0, 0, 0, 256)
    gradient.addColorStop(0, 'rgba(120,128,146,0)')
    gradient.addColorStop(0.45, 'rgba(120,128,146,0.16)')
    gradient.addColorStop(0.7, 'rgba(150,96,64,0.12)')
    gradient.addColorStop(1, 'rgba(120,128,146,0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, 16, 256)
  }
  return canvas
}

export function createEnvironment(renderer: THREE.WebGLRenderer) {
  const envScene = new THREE.Scene()
  const shell = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: 0x0a0604, side: THREE.BackSide }))
  envScene.add(shell)
  const strip = (width: number, height: number, color: THREE.ColorRepresentation, position: THREE.Vector3, look: THREE.Vector3) => {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }))
    panel.position.copy(position)
    panel.lookAt(look)
    envScene.add(panel)
    return panel
  }
  const panels = [
    strip(14, 1.2, 0xd8c2a8, new THREE.Vector3(0, 9, 2), new THREE.Vector3(0, 0, 0)),
    strip(3, 6, 0x8a6a4c, new THREE.Vector3(-10, 3, 6), new THREE.Vector3(0, 0, 0)),
    strip(3, 6, 0x6f6a66, new THREE.Vector3(10, 3, 6), new THREE.Vector3(0, 0, 0)),
    strip(10, 0.5, 0xa4501e, new THREE.Vector3(0, -1, 10), new THREE.Vector3(0, 0, 0)),
    strip(4, 2.5, 0x7a3c16, new THREE.Vector3(0, 2, -10), new THREE.Vector3(0, 0, 0)),
  ]
  const pmrem = new THREE.PMREMGenerator(renderer)
  const target = pmrem.fromScene(envScene, 0.03)
  pmrem.dispose()
  shell.geometry.dispose()
  ;(shell.material as THREE.Material).dispose()
  for (const panel of panels) {
    panel.geometry.dispose()
    ;(panel.material as THREE.Material).dispose()
  }
  return target
}

export interface StationFixture {
  setLevel: (level: number) => void
}

export interface Room {
  fixtures: StationFixture[]
  setPower: (value: number) => void
  update: (delta: number, focusX: number) => void
  dispose: () => void
}

export function createRoom(scene: THREE.Scene, stationXs: number[], decorSlots: DecorSlot[], start: number, end: number, lowPower: boolean): Room {
  const disposables: { dispose: () => void }[] = []
  const track = <T extends { dispose: () => void }>(item: T) => {
    disposables.push(item)
    return item
  }
  const length = end - start
  const middle = (start + end) / 2

  const floorMaterial = track(new THREE.MeshStandardMaterial({ color: 0x0d0907, roughness: 0.48, metalness: 0.25 }))
  const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(length + 60, 60)), floorMaterial)
  floor.rotation.x = -Math.PI / 2
  floor.position.set(middle, FLOOR_Y, 0)
  scene.add(floor)

  const wallMaterial = track(new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.96, metalness: 0 }))
  const wallHeight = CEILING_Y - FLOOR_Y
  const backWall = new THREE.Mesh(track(new THREE.PlaneGeometry(length + 60, wallHeight)), wallMaterial)
  backWall.position.set(middle, FLOOR_Y + wallHeight / 2, BACK_WALL_Z)
  scene.add(backWall)
  for (const [x, turn] of [
    [start - 9, Math.PI / 2],
    [end + 9, -Math.PI / 2],
  ] as const) {
    const side = new THREE.Mesh(track(new THREE.PlaneGeometry(40, wallHeight)), wallMaterial)
    side.position.set(x, FLOOR_Y + wallHeight / 2, 8)
    side.rotation.y = turn
    scene.add(side)
  }
  const ceilingMaterial = track(new THREE.MeshStandardMaterial({ color: 0x0b0806, roughness: 1 }))
  const ceiling = new THREE.Mesh(track(new THREE.PlaneGeometry(length + 60, 60)), ceilingMaterial)
  ceiling.rotation.x = Math.PI / 2
  ceiling.position.set(middle, CEILING_Y, 0)
  scene.add(ceiling)

  const washTexture = track(new THREE.CanvasTexture(washCanvas()))
  washTexture.colorSpace = THREE.SRGBColorSpace
  const washMaterial = track(
    new THREE.MeshBasicMaterial({ map: washTexture, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
  )
  const wash = new THREE.Mesh(track(new THREE.PlaneGeometry(length + 24, 7.5)), washMaterial)
  wash.position.set(middle, 1.4, BACK_WALL_Z + 0.03)
  scene.add(wash)

  const seamMaterial = track(new THREE.MeshStandardMaterial({ color: 0x1c130d, roughness: 0.7, metalness: 0.2 }))
  const seamGeometry = track(new THREE.BoxGeometry(0.035, wallHeight, 0.03))
  for (let x = start - 6; x <= end + 6; x += 4.6) {
    const seam = new THREE.Mesh(seamGeometry, seamMaterial)
    seam.position.set(x, FLOOR_Y + wallHeight / 2, BACK_WALL_Z + 0.015)
    scene.add(seam)
  }

  const table = track(createTableMaterial())
  const tableMaterial = table.material
  const tableLength = length + 4
  table.setLength(tableLength)
  const top = new THREE.Mesh(track(new RoundedBoxGeometry(tableLength, 0.12, TABLE_FRONT - TABLE_BACK, 4, 0.03)), tableMaterial)
  top.position.set(middle, -0.06, (TABLE_FRONT + TABLE_BACK) / 2)
  top.receiveShadow = true
  scene.add(top)
  const legMaterial = track(new THREE.MeshStandardMaterial({ color: 0x16100b, roughness: 0.6, metalness: 0.2 }))
  const legGeometry = track(new THREE.BoxGeometry(0.16, -FLOOR_Y - 0.12, 1.7))
  const legCount = Math.max(2, Math.round(tableLength / 9) + 1)
  for (let index = 0; index < legCount; index += 1) {
    const leg = new THREE.Mesh(legGeometry, legMaterial)
    leg.position.set(THREE.MathUtils.lerp(start - 1.2, end + 1.2, index / (legCount - 1)), (FLOOR_Y - 0.12) / 2, -0.15)
    scene.add(leg)
  }

  const stripMaterial = track(new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0, toneMapped: false }))
  const strip = new THREE.Mesh(track(new THREE.BoxGeometry(tableLength - 0.4, 0.012, 0.012)), stripMaterial)
  strip.position.set(middle, -0.125, TABLE_FRONT - 0.08)
  scene.add(strip)

  const floorGlowTexture = track(radialTexture([
    [0, 'rgba(255,100,28,0.55)'],
    [0.45, 'rgba(255,100,28,0.12)'],
    [1, 'rgba(255,100,28,0)'],
  ]))
  const floorGlowMaterial = track(
    new THREE.MeshBasicMaterial({ map: floorGlowTexture, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
  )
  const floorGlow = new THREE.Mesh(track(new THREE.PlaneGeometry(tableLength + 2, 4.2)), floorGlowMaterial)
  floorGlow.rotation.x = -Math.PI / 2
  floorGlow.position.set(middle, FLOOR_Y + 0.01, TABLE_FRONT + 0.6)
  scene.add(floorGlow)

  const poolTexture = track(radialTexture([
    [0, 'rgba(255,120,48,0.9)'],
    [0.35, 'rgba(255,100,28,0.35)'],
    [1, 'rgba(255,100,28,0)'],
  ]))
  const poolGeometry = track(new THREE.PlaneGeometry(3.4, 2.6))
  const coneGeometry = track(new THREE.CylinderGeometry(0.16, 1.5, CEILING_Y - 0.25, 48, 1, true))
  const lampGeometry = track(new THREE.CylinderGeometry(0.2, 0.2, 0.32, 32))
  const lensGeometry = track(new THREE.CircleGeometry(0.15, 32))
  const lampMaterial = track(new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.4, metalness: 0.7 }))
  const rodGeometry = track(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 8))

  const fixtures = stationXs.map((x): StationFixture => {
    const poolMaterial = track(
      new THREE.MeshBasicMaterial({ map: poolTexture, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
    )
    const pool = new THREE.Mesh(poolGeometry, poolMaterial)
    pool.rotation.x = -Math.PI / 2
    pool.position.set(x, 0.003, 0.15)
    pool.renderOrder = 1
    scene.add(pool)

    const coneMaterial = track(
      new THREE.ShaderMaterial({
        uniforms: { color: { value: ACCENT.clone() }, strength: { value: 0 } },
        vertexShader: CONE_VERTEX,
        fragmentShader: CONE_FRAGMENT,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    )
    const cone = new THREE.Mesh(coneGeometry, coneMaterial)
    cone.position.set(x, (CEILING_Y - 0.25) / 2, 0.15)
    cone.visible = !lowPower
    scene.add(cone)

    const lamp = new THREE.Mesh(lampGeometry, lampMaterial)
    lamp.position.set(x, CEILING_Y - 0.5, 0.15)
    scene.add(lamp)
    const rod = new THREE.Mesh(rodGeometry, lampMaterial)
    rod.position.set(x, CEILING_Y - 0.05, 0.15)
    scene.add(rod)
    const lensMaterial = track(new THREE.MeshBasicMaterial({ color: 0x2a2b30, toneMapped: false }))
    const lens = new THREE.Mesh(lensGeometry, lensMaterial)
    lens.rotation.x = Math.PI / 2
    lens.position.set(x, CEILING_Y - 0.665, 0.15)
    scene.add(lens)

    const lensOff = new THREE.Color(0x2a2b30)
    const lensOn = new THREE.Color('#ffb38a')
    return {
      setLevel: (level) => {
        poolMaterial.opacity = level * 0.42
        coneMaterial.uniforms.strength.value = level * 0.085
        lensMaterial.color.copy(lensOff).lerp(lensOn, level)
      },
    }
  })

  const decor = track(createDecor(scene, decorSlots, BACK_WALL_Z, lowPower))
  let power = 0

  return {
    fixtures,
    setPower: (value) => {
      power = value
      stripMaterial.opacity = value * 0.9
      floorGlowMaterial.opacity = value * 0.32
      washMaterial.opacity = value
    },
    update: (delta, focusX) => decor.update(delta, focusX, power),
    dispose: () => {
      for (const item of disposables) item.dispose()
    },
  }
}
