import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { screenGeometry } from '../../../../utils/shapes'
import { createWatchModel, WATCH_SCREEN_Z } from '../../../../utils/watchModel'

export interface WatchScreenSource {
  src: string
  width: number
  height: number
}

export interface WatchSceneOptions {
  screens: WatchScreenSource[]
  motion: boolean
  onReady: () => void
}

export interface WatchSceneApi {
  setTime: (time: number, immediate?: boolean) => void
  setPointer: (x: number, y: number) => void
  setMotion: (enabled: boolean) => void
  setActive: (active: boolean) => void
  dispose: () => void
}

interface Pose {
  rotateX: number
  rotateY: number
  rotateZ: number
  x: number
  y: number
  z: number
}

const SCREEN_WIDTH = 0.82
const TRANSITION = 0.6
const HALF = TRANSITION / 2

const START_POSE: Pose = { rotateX: 0.38, rotateY: -0.78, rotateZ: 0.1, x: 0.1, y: -0.05, z: -0.4 }
const HOLD_POSES: Pose[] = [
  { rotateX: 0.16, rotateY: -0.32, rotateZ: 0.04, x: 0.06, y: 0, z: 0 },
  { rotateX: -0.1, rotateY: 0.36, rotateZ: -0.05, x: -0.08, y: 0.02, z: 0.15 },
  { rotateX: 0.22, rotateY: -0.2, rotateZ: 0.07, x: 0.1, y: -0.02, z: -0.1 },
  { rotateX: 0.04, rotateY: 0.28, rotateZ: -0.03, x: -0.05, y: 0.03, z: 0.25 },
]
const FINAL_POSE: Pose = { rotateX: 0.06, rotateY: -0.12, rotateZ: 0, x: 0, y: 0, z: 0.2 }

const smooth = (edge0: number, edge1: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

const lerpPose = (a: Pose, b: Pose, t: number): Pose => ({
  rotateX: a.rotateX + (b.rotateX - a.rotateX) * t,
  rotateY: a.rotateY + (b.rotateY - a.rotateY) * t,
  rotateZ: a.rotateZ + (b.rotateZ - a.rotateZ) * t,
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  z: a.z + (b.z - a.z) * t,
})

const SCREEN_VERTEX = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const SCREEN_FRAGMENT = `
uniform sampler2D mapA;
uniform sampler2D mapB;
uniform vec2 windowA;
uniform vec2 windowB;
uniform float mixValue;
varying vec2 vUv;

vec4 sampleWindow(sampler2D map, vec2 window) {
  vec2 uv = vec2(vUv.x, window.x + vUv.y * window.y);
  return texture2D(map, uv);
}

void main() {
  vec4 a = sampleWindow(mapA, windowA);
  vec4 b = sampleWindow(mapB, windowB);
  float edge = mixValue * 1.45 - 0.15;
  float sweep = smoothstep(edge - 0.12, edge + 0.12, 1.0 - vUv.y + vUv.x * 0.15);
  float reveal = 1.0 - sweep;
  vec4 color = mix(a, b, reveal);
  float line = (1.0 - abs(sweep - 0.5) * 2.0) * step(0.001, mixValue) * step(mixValue, 0.999);
  vec3 base = vec3(0.035, 0.03, 0.07);
  vec3 rgb = mix(base, color.rgb, color.a) + vec3(0.55, 0.42, 1.0) * line * 0.35;
  gl_FragColor = vec4(rgb, 1.0);
  #include <colorspace_fragment>
}
`

export function createWatchScene(host: HTMLElement, options: WatchSceneOptions): WatchSceneApi {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.domElement.setAttribute('aria-hidden', 'true')
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const environment = new RoomEnvironment()
  const envTexture = pmrem.fromScene(environment, 0.04).texture
  scene.environment = envTexture
  scene.environmentIntensity = 0.55

  const key = new THREE.DirectionalLight(0xffffff, 1.8)
  key.position.set(3, 4, 5)
  scene.add(key)
  const rim = new THREE.DirectionalLight(0x9b6bff, 2.4)
  rim.position.set(-4, 1.5, -2)
  scene.add(rim)
  const warm = new THREE.DirectionalLight(0xff7a3c, 1.2)
  warm.position.set(4, -2, -3)
  scene.add(warm)

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50)
  camera.position.set(0, 0, 7.2)

  const screenHeight = SCREEN_WIDTH / (560 / 668)
  const watch = new THREE.Group()
  scene.add(watch)

  const model = createWatchModel('open', 24)
  watch.add(model.group)
  const crown = model.crown

  const loader = new THREE.TextureLoader()
  const placeholder = new THREE.DataTexture(new Uint8Array([9, 8, 18, 255]), 1, 1)
  placeholder.needsUpdate = true
  const textures: THREE.Texture[] = options.screens.map(() => placeholder)
  const screenAspect = SCREEN_WIDTH / screenHeight
  const windows = options.screens.map((screen) => Math.min(1, screen.width / screen.height / screenAspect))

  const uniforms = {
    mapA: { value: textures[0] },
    mapB: { value: textures[0] },
    windowA: { value: new THREE.Vector2(0, 1) },
    windowB: { value: new THREE.Vector2(0, 1) },
    mixValue: { value: 0 },
  }
  const screenMaterial = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: SCREEN_VERTEX,
    fragmentShader: SCREEN_FRAGMENT,
    toneMapped: false,
  })
  const screen = new THREE.Mesh(screenGeometry(SCREEN_WIDTH, screenHeight, 0.07), screenMaterial)
  screen.position.z = WATCH_SCREEN_Z
  watch.add(screen)

  const geometries = [screen.geometry]
  const materials = [screenMaterial]

  let targetTime = 0
  let currentTime = 0
  let pointerX = 0
  let pointerY = 0
  let pointerCurrentX = 0
  let pointerCurrentY = 0
  let motion = options.motion
  let active = false
  let frame = 0
  let needsRender = true
  let width = 0
  let height = 0
  let lastTick = performance.now()
  let elapsed = 0
  const count = options.screens.length
  let loaded = 0
  let disposed = false
  options.screens.forEach((source, index) => {
    loader.load(source.src, (texture) => {
      if (disposed) {
        texture.dispose()
        return
      }
      texture.colorSpace = THREE.SRGBColorSpace
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
      texture.minFilter = THREE.LinearMipmapLinearFilter
      textures[index] = texture
      loaded += 1
      if (index === 0 || loaded === options.screens.length) {
        needsRender = true
        if (index === 0) options.onReady()
      }
    })
  })


  const poseAt = (time: number): Pose => {
    const hold = (index: number) =>
      index === count - 1 ? FINAL_POSE : HOLD_POSES[index % HOLD_POSES.length]
    if (time <= 0.5) return lerpPose(START_POSE, hold(0), smooth(0, 0.5, time))
    const index = Math.min(count - 1, Math.floor(time - 0.5))
    const next = Math.min(count - 1, index + 1)
    return lerpPose(hold(index), hold(next), smooth(index + 0.5, index + 1.5, time))
  }

  const windowFor = (index: number, time: number) => {
    const visible = windows[index]
    const travel = 1 - visible
    const progress = travel > 0 ? smooth(index, index + 0.75, time) : 0
    return new THREE.Vector2(travel * (1 - progress), visible)
  }

  const updateScreen = (time: number) => {
    const shifted = Math.min(count - 1 + 0.999, Math.max(0, time + HALF))
    const base = Math.min(count - 1, Math.floor(shifted))
    const fraction = shifted - base
    const transitioning = base >= 1 && fraction < TRANSITION && time < count - 1 + HALF
    const from = transitioning ? base - 1 : base
    const to = base
    uniforms.mapA.value = textures[from]
    uniforms.mapB.value = textures[to]
    uniforms.windowA.value.copy(windowFor(from, time))
    uniforms.windowB.value.copy(windowFor(to, time))
    uniforms.mixValue.value = transitioning ? fraction / TRANSITION : 0
  }

  const resize = () => {
    const bounds = host.getBoundingClientRect()
    if (bounds.width === width && bounds.height === height) return
    width = bounds.width
    height = bounds.height
    renderer.setSize(width, height, false)
    camera.aspect = width / Math.max(1, height)
    const fitHeight = 3.5
    const fitWidth = 3.1
    const distanceForHeight = fitHeight / 2 / Math.tan((camera.fov * Math.PI) / 360)
    const distanceForWidth = fitWidth / 2 / Math.tan((camera.fov * Math.PI) / 360) / camera.aspect
    camera.position.z = Math.max(distanceForHeight, distanceForWidth)
    camera.updateProjectionMatrix()
    needsRender = true
  }

  const render = () => {
    frame = 0
    if (!active || disposed) return
    resize()
    const now = performance.now()
    const delta = Math.min(0.05, (now - lastTick) / 1000)
    lastTick = now
    elapsed += delta
    const ease = motion ? 1 - Math.pow(0.0015, delta) : 1
    const before = currentTime
    currentTime += (targetTime - currentTime) * ease
    if (Math.abs(targetTime - currentTime) < 0.0005) currentTime = targetTime
    pointerCurrentX += (pointerX - pointerCurrentX) * ease
    pointerCurrentY += (pointerY - pointerCurrentY) * ease
    const pose = poseAt(currentTime)
    const float = motion ? Math.sin(elapsed * 0.9) * 0.035 : 0
    watch.rotation.set(
      pose.rotateX + pointerCurrentY * 0.14,
      pose.rotateY + pointerCurrentX * 0.22,
      pose.rotateZ + (motion ? Math.sin(elapsed * 0.6) * 0.012 : 0),
    )
    watch.position.set(pose.x, pose.y + float, pose.z)
    crown.rotation.x = currentTime * 1.6
    updateScreen(currentTime)
    const moving = before !== currentTime || motion
    if (moving || needsRender) {
      renderer.render(scene, camera)
      needsRender = false
    }
    frame = requestAnimationFrame(render)
  }

  const start = () => {
    if (frame || !active) return
    lastTick = performance.now()
    frame = requestAnimationFrame(render)
  }

  const observer = new ResizeObserver(() => {
    needsRender = true
  })
  observer.observe(host)

  return {
    setTime: (time, immediate = false) => {
      targetTime = Math.max(0, Math.min(count, time))
      if (immediate) currentTime = targetTime
      needsRender = true
    },
    setPointer: (x, y) => {
      pointerX = x
      pointerY = y
      needsRender = true
    },
    setMotion: (enabled) => {
      motion = enabled
      needsRender = true
    },
    setActive: (value) => {
      active = value
      if (value) start()
      else if (frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
    },
    dispose: () => {
      disposed = true
      if (frame) cancelAnimationFrame(frame)
      observer.disconnect()
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
      model.dispose()
      textures.forEach((texture) => texture.dispose())
      placeholder.dispose()
      envTexture.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
