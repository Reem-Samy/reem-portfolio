import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export interface DecorSlot {
  x: number
  room: number
}

export interface Decor {
  update: (delta: number, focusX: number, power: number) => void
  dispose: () => void
}

const WARM = new THREE.Color('#ff9a4d')
const FLAME_TINT = new THREE.Color('#ffb066')
const LAMP_LIGHTS = 3
const CANDLE_LIGHTS = 2

const FLAME_VERTEX = `
uniform float time;
varying vec2 vUv;
varying float vSeed;
void main() {
  vUv = uv;
  vec3 origin = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vSeed = fract(sin(dot(origin.xz, vec2(12.9898, 78.233))) * 43758.5453);
  float sway = sin(time * 7.0 + vSeed * 40.0) * 0.5 + sin(time * 13.0 + vSeed * 9.0) * 0.25;
  vec3 local = position;
  local.x += sway * 0.12 * uv.y * uv.y;
  local.y *= 1.0 + sin(time * 9.0 + vSeed * 20.0) * 0.06;
  vec4 view = viewMatrix * vec4(origin, 1.0);
  vec3 cameraRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 world = origin + cameraRight * local.x * modelMatrix[0][0] + vec3(0.0, local.y * modelMatrix[1][1], 0.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`

const FLAME_FRAGMENT = `
uniform float power;
varying vec2 vUv;
varying float vSeed;
void main() {
  vec2 p = vUv - vec2(0.5, 0.0);
  float width = mix(0.5, 0.02, pow(vUv.y, 1.4)) * smoothstep(0.0, 0.18, vUv.y);
  float body = 1.0 - smoothstep(width * 0.55, width, abs(p.x));
  body *= 1.0 - smoothstep(0.75, 1.0, vUv.y);
  float core = (1.0 - smoothstep(width * 0.12, width * 0.42, abs(p.x))) * (1.0 - smoothstep(0.1, 0.55, vUv.y));
  vec3 outer = vec3(1.0, 0.45, 0.12);
  vec3 inner = vec3(1.0, 0.86, 0.62);
  vec3 base = vec3(0.25, 0.35, 1.0) * (1.0 - smoothstep(0.0, 0.16, vUv.y)) * 0.6;
  vec3 color = mix(outer, inner, core) + base;
  float alpha = clamp(body * (0.85 + core * 0.4), 0.0, 1.0) * power;
  gl_FragColor = vec4(color * alpha, alpha);
}
`

function noise1(x: number) {
  const i = Math.floor(x)
  const f = x - i
  const hash = (n: number) => {
    const s = Math.sin(n * 127.1) * 43758.5453
    return s - Math.floor(s)
  }
  const u = f * f * (3 - 2 * f)
  return hash(i) * (1 - u) + hash(i + 1) * u
}

function woodTextures() {
  const width = 1024
  const height = 256
  const color = document.createElement('canvas')
  const rough = document.createElement('canvas')
  color.width = rough.width = width
  color.height = rough.height = height
  const colorContext = color.getContext('2d')
  const roughContext = rough.getContext('2d')
  if (colorContext && roughContext) {
    const colorData = colorContext.createImageData(width, height)
    const roughData = roughContext.createImageData(width, height)
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const u = x / width
        const warp = noise1(u * 5 + y * 0.011) * 6 + noise1(u * 19 + 4.2) * 1.6
        const ring = Math.sin((y + warp * 5) * 0.55 + noise1(y * 0.08 + u * 2) * 2.4)
        const fine = noise1(x * 1.7 + y * 11.3) * 0.12
        const streak = Math.pow(Math.abs(ring), 0.6)
        const patch = noise1(u * 2.2 + y * 0.003) * 0.22
        const tone = 0.62 + streak * 0.2 + fine - patch
        const index = (y * width + x) * 4
        colorData.data[index] = Math.min(255, 66 * tone + 14)
        colorData.data[index + 1] = Math.min(255, 44 * tone + 10)
        colorData.data[index + 2] = Math.min(255, 30 * tone + 8)
        colorData.data[index + 3] = 255
        const r = 170 + (1 - streak) * 45 + fine * 60
        roughData.data[index] = roughData.data[index + 1] = roughData.data[index + 2] = Math.min(255, r)
        roughData.data[index + 3] = 255
      }
    }
    colorContext.putImageData(colorData, 0, 0)
    roughContext.putImageData(roughData, 0, 0)
  }
  const map = new THREE.CanvasTexture(color)
  map.colorSpace = THREE.SRGBColorSpace
  const roughnessMap = new THREE.CanvasTexture(rough)
  for (const texture of [map, roughnessMap]) {
    texture.wrapS = THREE.RepeatWrapping
    texture.wrapT = THREE.ClampToEdgeWrapping
    texture.anisotropy = 8
  }
  return { map, roughnessMap }
}

function weaveTexture() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (context) {
    context.clearRect(0, 0, size, size)
    const cell = 16
    context.fillStyle = 'rgba(120,84,52,0.55)'
    context.fillRect(0, 0, size, size)
    for (let row = 0; row < size / cell; row += 1) {
      for (let column = 0; column < size / cell; column += 1) {
        const x = column * cell
        const y = row * cell
        const over = (row + column) % 2 === 0
        context.fillStyle = over ? '#e2bf94' : '#c49a6a'
        context.fillRect(x, y + 3, cell, 9)
        context.fillStyle = over ? '#c49a6a' : '#e2bf94'
        context.fillRect(x + 3, y, 9, cell)
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(5, 2)
  return texture
}

function glowTexture(stops: [number, string][], size = 256) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (context) {
    const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    for (const [offset, color] of stops) gradient.addColorStop(offset, color)
    context.fillStyle = gradient
    context.fillRect(0, 0, size, size)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function wallPatternTexture() {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (context) {
    const gradient = context.createRadialGradient(size / 2, size * 0.62, 0, size / 2, size * 0.62, size / 2)
    gradient.addColorStop(0, 'rgba(255,170,96,0.95)')
    gradient.addColorStop(0.35, 'rgba(255,128,52,0.42)')
    gradient.addColorStop(1, 'rgba(255,100,28,0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, size, size)
    context.globalCompositeOperation = 'destination-out'
    context.fillStyle = 'rgba(0,0,0,0.38)'
    for (let x = 0; x < size; x += 18) context.fillRect(x, 0, 6, size)
    for (let y = 0; y < size; y += 18) context.fillRect(0, y, size, 6)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

interface LightSource {
  position: THREE.Vector3
  kind: 'lamp' | 'candle'
  seed: number
}

export function createTableMaterial() {
  const { map, roughnessMap } = woodTextures()
  const material = new THREE.MeshPhysicalMaterial({
    map,
    roughnessMap,
    roughness: 0.7,
    metalness: 0,
    clearcoat: 0.22,
    clearcoatRoughness: 0.5,
  })
  return {
    material,
    setLength: (length: number) => {
      map.repeat.set(length / 5, 1)
      roughnessMap.repeat.set(length / 5, 1)
    },
    dispose: () => {
      material.dispose()
      map.dispose()
      roughnessMap.dispose()
    },
  }
}

export function createDecor(scene: THREE.Scene, slots: DecorSlot[], wallZ: number, lowPower: boolean): Decor {
  const disposables: { dispose: () => void }[] = []
  const track = <T extends { dispose: () => void }>(item: T) => {
    disposables.push(item)
    return item
  }
  const root = new THREE.Group()
  scene.add(root)
  const sources: LightSource[] = []

  const brass = track(new THREE.MeshPhysicalMaterial({ color: 0xb58a55, metalness: 1, roughness: 0.32, clearcoat: 0.4 }))
  const weave = track(weaveTexture())
  const shadeMaterial = track(
    new THREE.MeshStandardMaterial({
      map: weave,
      alphaMap: weave,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      roughness: 0.9,
      emissive: new THREE.Color('#ff9a4d'),
      emissiveMap: weave,
      emissiveIntensity: 0,
    }),
  )
  const bulbMaterial = track(new THREE.MeshBasicMaterial({ color: 0xffd9a8, toneMapped: false }))
  const wax = track(new THREE.MeshStandardMaterial({ color: 0xf1e4cf, roughness: 0.55, emissive: new THREE.Color('#ff9a4d'), emissiveIntensity: 0.12 }))
  const wick = track(new THREE.MeshBasicMaterial({ color: 0x1a120c }))
  const bowl = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0,
      roughness: 0.04,
      transparent: true,
      opacity: 0.16,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  )
  const ceramic = track(new THREE.MeshPhysicalMaterial({ color: 0xe9e1d4, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.2 }))
  const clay = track(new THREE.MeshStandardMaterial({ color: 0x9a5a3a, roughness: 0.85 }))
  const stoneware = track(new THREE.MeshStandardMaterial({ color: 0x2a2624, roughness: 0.78 }))
  const coffee = track(new THREE.MeshStandardMaterial({ color: 0x2a160b, roughness: 0.2 }))
  const pages = track(new THREE.MeshStandardMaterial({ color: 0xe8dfcc, roughness: 0.95 }))
  const covers = [0x7a3b22, 0x1f2328, 0xc9b596, 0x3d4a3f].map((color) => track(new THREE.MeshStandardMaterial({ color, roughness: 0.82 })))
  const leather = track(new THREE.MeshStandardMaterial({ color: 0x4a2a1a, roughness: 0.7 }))
  const penMaterial = track(new THREE.MeshPhysicalMaterial({ color: 0x111215, metalness: 0.6, roughness: 0.3, clearcoat: 0.8 }))
  const stem = track(new THREE.MeshStandardMaterial({ color: 0xb9925f, roughness: 0.9 }))
  const tuft = track(new THREE.MeshStandardMaterial({ color: 0xd8bf94, roughness: 1, side: THREE.DoubleSide }))
  const wood = track(new THREE.MeshStandardMaterial({ color: 0x3a2416, roughness: 0.6 }))

  const flameMaterial = track(
    new THREE.ShaderMaterial({
      uniforms: { time: { value: 0 }, power: { value: 0 } },
      vertexShader: FLAME_VERTEX,
      fragmentShader: FLAME_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
  )
  const haloTexture = track(glowTexture([
    [0, 'rgba(255,190,120,0.9)'],
    [0.2, 'rgba(255,140,60,0.35)'],
    [1, 'rgba(255,100,28,0)'],
  ]))
  const haloMaterial = track(new THREE.SpriteMaterial({ map: haloTexture, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 }))
  const poolTexture = track(glowTexture([
    [0, 'rgba(255,150,70,0.8)'],
    [0.4, 'rgba(255,110,40,0.22)'],
    [1, 'rgba(255,100,28,0)'],
  ]))
  const poolMaterial = track(new THREE.MeshBasicMaterial({ map: poolTexture, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 }))
  const wallTexture = track(wallPatternTexture())
  const wallMaterial = track(new THREE.MeshBasicMaterial({ map: wallTexture, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 }))

  const shadeGeometry = track(new THREE.CylinderGeometry(0.17, 0.17, 0.36, 40, 1, true))
  const shadeRimGeometry = track(new THREE.TorusGeometry(0.17, 0.004, 6, 48))
  const bulbGeometry = track(new THREE.SphereGeometry(0.045, 20, 12))
  const lampStemGeometry = track(new THREE.CylinderGeometry(0.006, 0.006, 0.5, 10))
  const lampBaseGeometry = track(new THREE.CylinderGeometry(0.085, 0.095, 0.018, 36))
  const candleGeometry = track(new THREE.CylinderGeometry(0.034, 0.034, 1, 28))
  const wickGeometry = track(new THREE.CylinderGeometry(0.0018, 0.0018, 0.014, 6))
  const flameGeometry = track(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0))
  const bowlGeometry = track(new THREE.SphereGeometry(0.075, 36, 18, 0, Math.PI * 2, Math.PI * 0.22, Math.PI * 0.78))
  const poolGeometry = track(new THREE.PlaneGeometry(1, 1))
  const mugGeometry = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.044, 0),
        new THREE.Vector2(0.047, 0.004),
        new THREE.Vector2(0.05, 0.1),
        new THREE.Vector2(0.044, 0.1),
        new THREE.Vector2(0.041, 0.012),
        new THREE.Vector2(0, 0.012),
      ],
      36,
    ),
  )
  const handleGeometry = track(new THREE.TorusGeometry(0.026, 0.007, 10, 24, Math.PI * 1.2))
  const coffeeGeometry = track(new THREE.CircleGeometry(0.042, 28))
  const vaseGeometry = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.05, 0),
        new THREE.Vector2(0.075, 0.05),
        new THREE.Vector2(0.078, 0.11),
        new THREE.Vector2(0.05, 0.19),
        new THREE.Vector2(0.026, 0.24),
        new THREE.Vector2(0.03, 0.26),
        new THREE.Vector2(0.022, 0.26),
      ],
      36,
    ),
  )
  const stemGeometry = track(new THREE.CylinderGeometry(0.0022, 0.0028, 0.5, 5).translate(0, 0.25, 0))
  const tuftGeometry = track(new THREE.PlaneGeometry(0.05, 0.12).translate(0, 0.06, 0))
  const trayGeometry = track(new THREE.CylinderGeometry(0.2, 0.2, 0.014, 48))

  const flames: THREE.Mesh[] = []
  const halos: THREE.Sprite[] = []
  const pools: THREE.Mesh[] = []

  const pool = (x: number, z: number, size: number) => {
    const node = new THREE.Mesh(poolGeometry, poolMaterial)
    node.rotation.x = -Math.PI / 2
    node.position.set(x, 0.002, z)
    node.scale.set(size, size, 1)
    node.renderOrder = 1
    root.add(node)
    pools.push(node)
  }

  const lamp = (x: number, z: number) => {
    const group = new THREE.Group()
    group.position.set(x, 0, z)
    root.add(group)
    group.add(new THREE.Mesh(lampBaseGeometry, brass).translateY(0.009))
    group.add(new THREE.Mesh(lampStemGeometry, brass).translateY(0.26))
    const shade = new THREE.Mesh(shadeGeometry, shadeMaterial)
    shade.position.y = 0.62
    group.add(shade)
    for (const y of [0.44, 0.8]) {
      const rim = new THREE.Mesh(shadeRimGeometry, brass)
      rim.rotation.x = Math.PI / 2
      rim.position.y = y
      group.add(rim)
    }
    const bulb = new THREE.Mesh(bulbGeometry, bulbMaterial)
    bulb.position.y = 0.6
    group.add(bulb)
    const halo = new THREE.Sprite(haloMaterial)
    halo.position.set(x, 0.62, z)
    halo.scale.setScalar(0.9)
    root.add(halo)
    halos.push(halo)
    pool(x, z + 0.1, 1.6)
    const wall = new THREE.Mesh(poolGeometry, wallMaterial)
    wall.position.set(x, 1.3, wallZ + 0.04)
    wall.scale.set(3.4, 3.4, 1)
    root.add(wall)
    sources.push({ position: new THREE.Vector3(x, 0.62, z), kind: 'lamp', seed: Math.random() })
  }

  const candle = (x: number, z: number, height: number, glass: boolean) => {
    const group = new THREE.Group()
    group.position.set(x, 0, z)
    root.add(group)
    const body = new THREE.Mesh(candleGeometry, wax)
    body.scale.set(glass ? 0.85 : 1, height, glass ? 0.85 : 1)
    body.position.y = height / 2 + 0.004
    group.add(body)
    const thread = new THREE.Mesh(wickGeometry, wick)
    thread.position.y = height + 0.011
    group.add(thread)
    const flame = new THREE.Mesh(flameGeometry, flameMaterial)
    flame.position.y = height + 0.012
    flame.scale.set(0.03, 0.075, 1)
    flame.renderOrder = 4
    flame.frustumCulled = false
    group.add(flame)
    flames.push(flame)
    if (glass) {
      const globe = new THREE.Mesh(bowlGeometry, bowl)
      globe.position.y = 0.062
      globe.renderOrder = 5
      group.add(globe)
    }
    const halo = new THREE.Sprite(haloMaterial)
    halo.position.set(x, height + 0.045, z)
    halo.scale.setScalar(0.32)
    root.add(halo)
    halos.push(halo)
    pool(x, z, 0.75)
    sources.push({ position: new THREE.Vector3(x, height + 0.05, z), kind: 'candle', seed: Math.random() })
  }

  const books = (x: number, z: number, turn: number) => {
    const group = new THREE.Group()
    group.position.set(x, 0, z)
    group.rotation.y = turn
    root.add(group)
    let y = 0
    const sizes: [number, number, number][] = [
      [0.42, 0.045, 0.3],
      [0.38, 0.032, 0.27],
      [0.34, 0.05, 0.25],
    ]
    sizes.forEach(([w, h, d], index) => {
      const book = new THREE.Group()
      book.position.y = y + h / 2
      book.rotation.y = (index - 1) * 0.12
      const cover = covers[index % covers.length]
      book.add(new THREE.Mesh(track(new RoundedBoxGeometry(w, h, d, 2, 0.004)), cover))
      const block = new THREE.Mesh(track(new THREE.BoxGeometry(w - 0.012, h - 0.008, d - 0.006)), pages)
      block.position.x = 0.008
      book.add(block)
      group.add(book)
      y += h
    })
    return y
  }

  const mug = (x: number, z: number, y = 0, turn = 0) => {
    const group = new THREE.Group()
    group.position.set(x, y, z)
    group.rotation.y = turn
    root.add(group)
    group.add(new THREE.Mesh(mugGeometry, ceramic))
    const handle = new THREE.Mesh(handleGeometry, ceramic)
    handle.position.set(0.052, 0.052, 0)
    handle.rotation.z = -Math.PI * 0.6
    group.add(handle)
    const drink = new THREE.Mesh(coffeeGeometry, coffee)
    drink.rotation.x = -Math.PI / 2
    drink.position.y = 0.085
    group.add(drink)
  }

  const notebook = (x: number, z: number, turn: number) => {
    const group = new THREE.Group()
    group.position.set(x, 0, z)
    group.rotation.y = turn
    root.add(group)
    group.add(new THREE.Mesh(track(new RoundedBoxGeometry(0.3, 0.018, 0.4, 2, 0.006)), leather).translateY(0.009))
    const strapBand = new THREE.Mesh(track(new THREE.BoxGeometry(0.012, 0.02, 0.402)), stoneware)
    strapBand.position.set(0.11, 0.009, 0)
    group.add(strapBand)
    const pen = new THREE.Mesh(track(new THREE.CylinderGeometry(0.0055, 0.0055, 0.24, 12)), penMaterial)
    pen.rotation.z = Math.PI / 2
    pen.rotation.y = 0.5
    pen.position.set(0.02, 0.025, 0.04)
    group.add(pen)
  }

  const vase = (x: number, z: number) => {
    const group = new THREE.Group()
    group.position.set(x, 0, z)
    root.add(group)
    group.add(new THREE.Mesh(vaseGeometry, clay))
    for (let index = 0; index < 7; index += 1) {
      const angle = (index / 7) * Math.PI * 2
      const lean = 0.12 + (index % 3) * 0.08
      const reed = new THREE.Group()
      reed.position.y = 0.2
      reed.rotation.set(Math.cos(angle) * lean, 0, Math.sin(angle) * lean)
      reed.scale.y = 0.8 + (index % 4) * 0.12
      reed.add(new THREE.Mesh(stemGeometry, stem))
      const head = new THREE.Mesh(tuftGeometry, tuft)
      head.position.y = 0.46
      head.rotation.y = angle
      reed.add(head)
      group.add(reed)
    }
  }

  const tray = (x: number, z: number) => {
    const node = new THREE.Mesh(trayGeometry, wood)
    node.position.set(x, 0.007, z)
    root.add(node)
    return 0.014
  }

  slots.forEach((slot, index) => {
    const { x, room } = slot
    const spread = Math.min(1, room / 1.9)
    const pattern = index % 3
    if (pattern === 0) {
      lamp(x - 0.12 * spread, -0.92)
      const top = books(x + 0.28 * spread, 0.55, -0.18)
      mug(x + 0.3 * spread, 0.55, top, 0.6)
      candle(x - 0.35 * spread, 0.62, 0.11, true)
    } else if (pattern === 1) {
      vase(x + 0.2 * spread, -0.85)
      const lift = tray(x - 0.1 * spread, 0.5)
      for (const [dx, dz, height] of [
        [-0.07, -0.05, 0.16],
        [0.07, -0.04, 0.11],
        [0, 0.07, 0.075],
      ] as const) {
        candle(x - 0.1 * spread + dx, 0.5 + dz, height + lift, false)
      }
    } else {
      lamp(x + 0.1 * spread, -0.92)
      notebook(x - 0.18 * spread, 0.5, 0.35)
      candle(x + 0.32 * spread, 0.66, 0.12, true)
      mug(x - 0.42 * spread, -0.55, 0, -0.4)
    }
  })

  const lampPool = Array.from({ length: lowPower ? 1 : LAMP_LIGHTS }, () => {
    const light = new THREE.PointLight(WARM, 0, 4.2, 1.6)
    scene.add(light)
    return light
  })
  const candlePool = Array.from({ length: lowPower ? 0 : CANDLE_LIGHTS }, () => {
    const light = new THREE.PointLight(FLAME_TINT, 0, 1.6, 2)
    scene.add(light)
    return light
  })

  const lamps = sources.filter((source) => source.kind === 'lamp')
  const candles = sources.filter((source) => source.kind === 'candle')
  let time = 0

  const assign = (pool: THREE.PointLight[], list: LightSource[], focusX: number, near: number, far: number, peak: number, power: number) => {
    const ranked = list
      .map((source) => ({ source, distance: Math.abs(source.position.x - focusX) }))
      .sort((a, b) => a.distance - b.distance)
    pool.forEach((light, slot) => {
      const entry = ranked[slot]
      if (!entry) {
        light.intensity = 0
        return
      }
      const fade = 1 - THREE.MathUtils.smoothstep(entry.distance, near, far)
      const flicker =
        entry.source.kind === 'candle'
          ? 0.82 + Math.sin(time * 11 + entry.source.seed * 30) * 0.1 + Math.sin(time * 23 + entry.source.seed * 7) * 0.08
          : 1
      light.position.copy(entry.source.position)
      light.intensity = peak * fade * flicker * power
    })
  }

  return {
    update: (delta, focusX, power) => {
      time += delta
      flameMaterial.uniforms.time.value = time
      flameMaterial.uniforms.power.value = power
      const breath = 0.92 + Math.sin(time * 2.3) * 0.05 + Math.sin(time * 5.1) * 0.03
      haloMaterial.opacity = power * 0.75 * breath
      poolMaterial.opacity = power * 0.38 * breath
      wallMaterial.opacity = power * 0.16
      shadeMaterial.emissiveIntensity = power * 1.1
      wax.emissiveIntensity = 0.04 + power * 0.14
      assign(lampPool, lamps, focusX, 3.6, 6.4, 2.6, power)
      assign(candlePool, candles, focusX, 1.8, 3.4, 0.55, power)
    },
    dispose: () => {
      for (const light of [...lampPool, ...candlePool]) {
        scene.remove(light)
        light.dispose()
      }
      scene.remove(root)
      for (const item of disposables) item.dispose()
    },
  }
}
