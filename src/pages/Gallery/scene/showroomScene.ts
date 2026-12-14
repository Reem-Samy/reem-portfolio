import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { ShowroomStation } from '../../../data/gallery/showroom'
import { buildDevice, DeviceKit, type DeviceBuild, type ViewTarget } from './devices'
import { ACCENT, CEILING_Y, createEnvironment, createRoom, type Room } from './room'
import { TextureStore } from './textures'

export interface SafeArea {
  left: number
  right: number
  top: number
  bottom: number
}

export interface ExploreState {
  station: number
  index: number
  count: number
  label: string
  scroll: number | null
}

export type IntroPhase = 'title' | 'travel' | 'done'

export interface ShowroomOptions {
  reduced: boolean
  lowPower: boolean
  galleryArea: () => SafeArea
  exploreArea: () => SafeArea
  onLoad: (progress: number) => void
  onIntro: (phase: IntroPhase) => void
  onExplore: (state: ExploreState) => void
}

export interface ShowroomHandle {
  setProgress: (progress: number) => void
  intro: () => void
  skipIntro: () => void
  explore: (station: number) => void
  leave: () => void
  step: (direction: 1 | -1) => void
  goTo: (index: number) => void
  wheel: (pixels: number) => void
  setView: (index: number) => void
  pick: (clientX: number, clientY: number) => number | null
  setHover: (station: number | null) => void
  nudge: (x: number, y: number) => void
  relayout: () => void
  dispose: () => void
}

interface Station {
  data: ShowroomStation
  build: DeviceBuild
  x: number
  box: THREE.Box3
  level: number
  shown: number
  timer: number
  model: THREE.Object3D | null
  modelState: 'idle' | 'loading' | 'ready'
}

interface Pose {
  position: THREE.Vector3
  target: THREE.Vector3
}

const STATION_GAP = 1.9
const SPOT_POOL = 3
const AUTO_ADVANCE = 4.8
const DEG = Math.PI / 180
const GALLERY_DIRECTION = new THREE.Vector3(-0.34, 0.3, 1).normalize()
const MODEL_DIRECTION = new THREE.Vector3(-0.32, 0.36, 1).normalize()
const UP = new THREE.Vector3(0, 1, 0)

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const phase = (time: number, start: number, end: number) => clamp01((time - start) / (end - start))

export function createShowroomScene(canvas: HTMLCanvasElement, stations: ShowroomStation[], options: ShowroomOptions): ShowroomHandle {
  const { reduced, lowPower } = options
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? 1.5 : 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05

  const scene = new THREE.Scene()
  const background = new THREE.Color(0x080504)
  scene.background = background
  scene.fog = new THREE.Fog(background, 16, 46)
  const environment = createEnvironment(renderer)
  scene.environment = environment.texture
  scene.environmentIntensity = 0.85

  const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 120)
  const kit = new DeviceKit()
  const store = new TextureStore(renderer)

  const hemisphere = new THREE.HemisphereLight(0xffc896, 0x1a0e07, 0)
  scene.add(hemisphere)
  const key = new THREE.SpotLight(0xffe4c8, 0, 0, 0.55, 0.9, 0)
  scene.add(key, key.target)
  const spots = Array.from({ length: SPOT_POOL }, () => {
    const spot = new THREE.SpotLight(ACCENT, 0, 0, 0.34, 0.85, 1.1)
    scene.add(spot, spot.target)
    return { light: spot, station: -1 }
  })

  const built: Station[] = []
  let cursor = 0
  stations.forEach((data, index) => {
    const build = buildDevice(kit, store, data)
    const x = index === 0 ? 0 : cursor + built[index - 1].build.width / 2 + STATION_GAP + build.width / 2
    cursor = x
    build.group.position.set(x, 0, 0)
    scene.add(build.group)
    built.push({ data, build, x, box: new THREE.Box3(), level: 0, shown: 0, timer: 0, model: null, modelState: 'idle' })
  })
  const start = built[0]?.x ?? 0
  const end = built[built.length - 1]?.x ?? 0
  const decorSlots = built.slice(0, -1).map((station, index) => {
    const next = built[index + 1]
    const left = station.x + station.build.width / 2
    const right = next.x - next.build.width / 2
    return { x: (left + right) / 2, room: right - left }
  })
  if (built.length > 0) {
    const first = built[0]
    const last = built[built.length - 1]
    decorSlots.unshift({ x: first.x - first.build.width / 2 - 1.05, room: 1.5 })
    decorSlots.push({ x: last.x + last.build.width / 2 + 1.05, room: 1.5 })
  }
  const room: Room = createRoom(
    scene,
    built.map((station) => station.x),
    decorSlots,
    start - (built[0]?.build.width ?? 0) / 2,
    end + (built[built.length - 1]?.build.width ?? 0) / 2,
    lowPower,
  )

  const refreshBox = (station: Station) => {
    station.build.group.updateMatrixWorld(true)
    station.box.setFromObject(station.build.group, true)
    station.box.min.y = Math.max(station.box.min.y, 0)
    station.box.expandByScalar(0.04)
  }
  for (const station of built) refreshBox(station)

  store.onProgress = (settled, requested) => options.onLoad(requested === 0 ? 1 : settled / requested)
  for (const station of built) {
    for (const surface of station.build.surfaces) surface.show(0, true)
  }
  if (built.every((station) => station.build.surfaces.length === 0)) options.onLoad(1)

  const loader = new GLTFLoader()
  const loadedResources: { dispose: () => void }[] = []
  const loadModel = (station: Station) => {
    const model = station.data.model
    if (!model || station.modelState !== 'idle') return
    station.modelState = 'loading'
    loader.load(
      model.url,
      (gltf) => {
        if (disposed) return
        const object = gltf.scene
        object.traverse((node) => {
          if (node instanceof THREE.Mesh) {
            loadedResources.push(node.geometry as THREE.BufferGeometry)
            const materials = Array.isArray(node.material) ? node.material : [node.material]
            for (const material of materials as THREE.Material[]) {
              loadedResources.push(material)
              for (const value of Object.values(material)) {
                if (value instanceof THREE.Texture) loadedResources.push(value)
              }
            }
          }
        })
        object.updateMatrixWorld(true)
        const meshes: THREE.Mesh[] = []
        object.traverse((node) => {
          if ((node as THREE.Mesh).isMesh) meshes.push(node as THREE.Mesh)
        })
        const overall = new THREE.Box3().setFromObject(object)
        const overallSize = overall.getSize(new THREE.Vector3())
        const reach = Math.max(overallSize.x, overallSize.z)
        const box = new THREE.Box3()
        for (const node of meshes) {
          const part = new THREE.Box3().setFromObject(node)
          const partSize = part.getSize(new THREE.Vector3())
          const ground = partSize.y < Math.max(partSize.x, partSize.z) * 0.02 && Math.max(partSize.x, partSize.z) > reach * 0.6 && meshes.length > 1
          if (ground) node.visible = false
          else box.union(part)
        }
        if (box.isEmpty()) box.copy(overall)
        const size = box.getSize(new THREE.Vector3())
        const scale = Math.min(1.12 / Math.max(size.x, size.z), 0.92 / size.y)
        object.scale.setScalar(scale)
        const center = box.getCenter(new THREE.Vector3())
        object.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale)
        const turntable = station.build.group.getObjectByName('turntable')
        turntable?.add(object)
        station.model = object
        station.modelState = 'ready'
        const height = size.y * scale
        station.build.primary.object.position.y = 0.05 + height * 0.5
        station.build.primary.height = Math.max(height, 0.4)
        station.build.primary.width = Math.max(size.x, size.z) * scale
        refreshBox(station)
      },
      undefined,
      () => {
        station.modelState = 'idle'
      },
    )
  }

  const controls = new OrbitControls(camera, canvas)
  controls.enabled = false
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.enablePan = false
  controls.rotateSpeed = 0.7
  controls.zoomSpeed = 0.8
  controls.minPolarAngle = 8 * DEG
  controls.maxPolarAngle = 88 * DEG
  canvas.style.touchAction = 'pan-y'

  let width = 1
  let height = 1
  let progress = 0
  let shownProgress = 0
  let introTime = reduced ? Infinity : -1
  let introPhase: IntroPhase | null = reduced ? 'done' : null
  let power = reduced ? 1 : 0
  let exploring = -1
  let exploreIndex = 0
  let overflow = 0
  let cooldown = 0
  let hover: number | null = null
  let lastState = ''
  let disposed = false
  let frame = 0
  let visible = true
  let viewTween: { from: THREE.Spherical; to: THREE.Spherical; time: number } | null = null
  const pointer = new THREE.Vector2()
  const pointerTarget = new THREE.Vector2()
  const current: Pose = { position: new THREE.Vector3(), target: new THREE.Vector3() }
  const raycaster = new THREE.Raycaster()

  const viewSize = (distance: number) => {
    const halfHeight = distance * Math.tan((camera.fov * DEG) / 2)
    return { halfHeight, halfWidth: halfHeight * camera.aspect }
  }

  const frameTarget = (center: THREE.Vector3, direction: THREE.Vector3, sizeWidth: number, sizeHeight: number, area: SafeArea, fill: number): Pose => {
    const availableWidth = Math.max(0.2, (width - area.left - area.right) / width)
    const availableHeight = Math.max(0.2, (height - area.top - area.bottom) / height)
    const tan = Math.tan((camera.fov * DEG) / 2)
    const distance = Math.max(sizeHeight / (2 * tan * availableHeight * fill), sizeWidth / (2 * tan * camera.aspect * availableWidth * fill))
    const position = center.clone().addScaledVector(direction, distance)
    const forward = direction.clone().negate()
    const right = new THREE.Vector3().crossVectors(forward, UP).normalize()
    const up = new THREE.Vector3().crossVectors(right, forward).normalize()
    const { halfWidth, halfHeight } = viewSize(distance)
    const offsetX = ((area.left + (width - area.left - area.right) / 2) / width) * 2 - 1
    const offsetY = 1 - ((area.top + (height - area.top - area.bottom) / 2) / height) * 2
    const shift = right.multiplyScalar(-offsetX * halfWidth).addScaledVector(up, -offsetY * halfHeight)
    return { position: position.add(shift), target: center.clone().add(shift) }
  }

  const stationPose = (index: number): Pose => {
    const station = built[index]
    const box = station.box
    const center = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())
    center.y = Math.max(center.y, 0.18)
    const span = Math.max(size.x, 0.9)
    const tall = Math.max(size.y, 0.45) * 1.25
    return frameTarget(center, GALLERY_DIRECTION, span, tall, options.galleryArea(), 0.9)
  }

  const targetPose = (target: ViewTarget, direction?: THREE.Vector3, fill = 0.9): Pose => {
    const center = target.object.getWorldPosition(new THREE.Vector3())
    const normal = direction ?? new THREE.Vector3(0, 0, 1).transformDirection(target.object.matrixWorld)
    const viewing = normal.clone().multiplyScalar(0.94).add(new THREE.Vector3(0, 0.06, 0)).normalize()
    return frameTarget(center, viewing, target.width, target.height, options.exploreArea(), fill)
  }

  const journeyPose = (at: number): Pose => {
    const clamped = THREE.MathUtils.clamp(at, 0, built.length - 1)
    const lower = Math.floor(clamped)
    const upper = Math.min(built.length - 1, lower + 1)
    const mix = easeInOut(clamped - lower)
    const a = stationPose(lower)
    const b = stationPose(upper)
    const pose = {
      position: a.position.clone().lerp(b.position, mix),
      target: a.target.clone().lerp(b.target, mix),
    }
    const walk = Math.sin(mix * Math.PI)
    pose.position.add(new THREE.Vector3(0, 0.32, 1.15).multiplyScalar(walk))
    pose.position.x += pointer.x * 0.12
    pose.position.y += pointer.y * 0.06
    return pose
  }

  const wideStart = (): Pose => ({
    position: new THREE.Vector3(start - 7.5, 4.6, 9.5),
    target: new THREE.Vector3(start + Math.min(16, (end - start) * 0.45), -0.8, -1.2),
  })
  const wideDrift = (): Pose => ({
    position: new THREE.Vector3(start - 4.6, 2.9, 7),
    target: new THREE.Vector3(start + Math.min(10, (end - start) * 0.3), -0.4, -0.8),
  })

  const lerpPose = (a: Pose, b: Pose, t: number): Pose => ({
    position: a.position.clone().lerp(b.position, t),
    target: a.target.clone().lerp(b.target, t),
  })

  const desiredPose = (): Pose => {
    if (exploring >= 0) {
      const station = built[exploring]
      if (station.data.device === 'prints') {
        const view = station.build.views[exploreIndex] ?? station.build.primary
        const flat = Math.abs(new THREE.Vector3(0, 0, 1).transformDirection(view.object.matrixWorld).y) > 0.7
        const direction = flat ? new THREE.Vector3(0, 0.82, 0.58).normalize() : undefined
        return targetPose(view, direction, flat ? 0.72 : 0.84)
      }
      if (station.data.device === 'model') return targetPose(station.build.primary, MODEL_DIRECTION, 0.72)
      if (station.data.device === 'cockpit') return targetPose(station.build.primary, new THREE.Vector3(-0.06, 0.18, 1).normalize(), 0.92)
      return targetPose(station.build.primary, undefined, station.data.device === 'watch' ? 0.62 : 0.86)
    }
    if (introTime >= 0 && introTime < 5.4) {
      const drift = easeInOut(phase(introTime, 0, 3.1))
      const travel = easeInOut(phase(introTime, 3.1, 5.4))
      const early = lerpPose(wideStart(), wideDrift(), drift)
      return travel > 0 ? lerpPose(early, journeyPose(0), travel) : early
    }
    if (introTime < 0) return wideStart()
    return journeyPose(shownProgress)
  }

  const emitExplore = () => {
    if (exploring < 0) return
    const station = built[exploring]
    const surface = station.build.surfaces[0]
    const count = station.data.device === 'prints' ? station.build.views.length : station.data.screens.length
    const index = station.data.device === 'prints' ? exploreIndex : surface ? surface.index : 0
    const label = station.data.screens[index]?.label ?? station.data.title
    const scroll = surface && station.data.device !== 'prints' && surface.scrollable ? Math.round(surface.scroll * 100) / 100 : null
    const signature = `${exploring}:${index}:${count}:${scroll ?? '-'}`
    if (signature === lastState) return
    lastState = signature
    options.onExplore({ station: exploring, index, count, label, scroll })
  }

  const showScreen = (station: Station, index: number) => {
    station.shown = index
    for (const surface of station.build.surfaces) {
      if (station.data.device !== 'prints') surface.show(index)
    }
  }

  const resize = () => {
    const parent = canvas.parentElement
    width = Math.max(1, parent?.clientWidth ?? window.innerWidth)
    height = Math.max(1, parent?.clientHeight ?? window.innerHeight)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.fov = camera.aspect < 0.8 ? 48 : 36
    camera.updateProjectionMatrix()
  }
  const resizeObserver = new ResizeObserver(resize)
  if (canvas.parentElement) resizeObserver.observe(canvas.parentElement)
  resize()

  const startPose = reduced ? journeyPose(0) : wideStart()
  current.position.copy(startPose.position)
  current.target.copy(startPose.target)
  camera.position.copy(current.position)
  camera.lookAt(current.target)

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true
  })
  intersection.observe(canvas)

  const levelFor = (index: number) => {
    if (exploring >= 0) return index === exploring ? 1 : 0.08
    const distance = Math.abs(shownProgress - index)
    const base = clamp01(1 - distance * 1.25)
    const hovered = hover === index ? 0.12 : 0
    return clamp01(base * base * (3 - 2 * base) + hovered)
  }

  const timer = new THREE.Timer()
  timer.connect(document)
  const tick = () => {
    frame = requestAnimationFrame(tick)
    timer.update()
    const delta = Math.min(timer.getDelta(), 0.05)
    if (!visible || document.hidden) return

    if (introTime >= 0 && introTime !== Infinity) {
      introTime += delta
      if (introPhase === null && introTime > 0.5) {
        introPhase = 'title'
        options.onIntro('title')
      }
      if (introPhase === 'title' && introTime > 3.1) {
        introPhase = 'travel'
        options.onIntro('travel')
      }
      if (introPhase === 'travel' && introTime >= 5.4) {
        introPhase = 'done'
        introTime = Infinity
        options.onIntro('done')
      }
    }
    const introClock = introTime === Infinity ? 99 : Math.max(0, introTime)
    power = reduced ? 1 : clamp01(introClock / 1.8)
    room.setPower(power)
    hemisphere.intensity = 1.15 * power

    shownProgress = reduced ? progress : THREE.MathUtils.damp(shownProgress, progress, 5.5, delta)
    pointer.x = THREE.MathUtils.damp(pointer.x, pointerTarget.x, 3, delta)
    pointer.y = THREE.MathUtils.damp(pointer.y, pointerTarget.y, 3, delta)

    const introGate = introTime === Infinity ? 1 : phase(introClock, 4.3, 5.4)
    built.forEach((station, index) => {
      const target = levelFor(index) * introGate
      station.level = reduced ? target : THREE.MathUtils.damp(station.level, target, 4, delta)
      room.fixtures[index].setLevel(station.level)
      const screenPower = reduced ? 1 : clamp01((introClock - 0.9 - index * 0.12) / 0.5)
      for (const surface of station.build.surfaces) {
        surface.setPower(screenPower)
        surface.update(delta, reduced)
      }
      const spin = !reduced && exploring !== index
      station.build.update?.(delta, Math.max(station.level, 0.15), spin)
      if (exploring === index && station.model) {
        const turntable = station.build.group.getObjectByName('turntable')
        if (turntable) turntable.rotation.y = THREE.MathUtils.damp(turntable.rotation.y, Math.round(turntable.rotation.y / (Math.PI * 2)) * Math.PI * 2, 4, delta)
      }
      if (station.data.model && station.modelState === 'idle' && (Math.abs(shownProgress - index) < 2.6 || exploring === index)) loadModel(station)
      const cycling = !reduced && exploring < 0 && introTime === Infinity && station.level > 0.85 && station.data.screens.length > 1 && station.data.device !== 'prints'
      if (cycling) {
        station.timer += delta
        if (station.timer > AUTO_ADVANCE) {
          station.timer = 0
          showScreen(station, station.shown + 1)
        }
      } else {
        station.timer = 0
      }
    })

    const anchor = exploring >= 0 ? exploring : Math.round(THREE.MathUtils.clamp(shownProgress, 0, built.length - 1))
    const nearby = [anchor - 1, anchor, anchor + 1].filter((index) => index >= 0 && index < built.length)
    spots.forEach((spot, slot) => {
      const index = nearby[slot]
      if (index === undefined) {
        spot.light.intensity = 0
        return
      }
      const station = built[index]
      const center = station.box.getCenter(new THREE.Vector3())
      spot.light.position.set(station.x, CEILING_Y - 0.7, 0.4)
      spot.light.target.position.set(station.x, center.y * 0.4, 0.1)
      spot.light.intensity = station.level * 14
    })

    const focusIndex = THREE.MathUtils.clamp(anchor, 0, built.length - 1)
    const focusStation = built[focusIndex]
    if (focusStation) {
      const center = focusStation.box.getCenter(new THREE.Vector3())
      key.target.position.copy(center)
      key.position.set(focusStation.x - 2.2, 4.6, 5.2)
      key.intensity = (exploring >= 0 ? 2.4 : 1.7) * power
    }

    if (controls.enabled) {
      if (viewTween) {
        viewTween.time = Math.min(1, viewTween.time + delta / 1.1)
        const k = 1 - (1 - viewTween.time) ** 4
        const spherical = new THREE.Spherical(
          THREE.MathUtils.lerp(viewTween.from.radius, viewTween.to.radius, k),
          THREE.MathUtils.lerp(viewTween.from.phi, viewTween.to.phi, k),
          THREE.MathUtils.lerp(viewTween.from.theta, viewTween.to.theta, k),
        )
        camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(spherical))
        if (viewTween.time >= 1) viewTween = null
      }
      controls.update(delta)
      current.position.copy(camera.position)
      current.target.copy(controls.target)
    } else {
      const desired = desiredPose()
      const rate = exploring >= 0 ? 3.4 : introTime !== Infinity ? 9 : 4.2
      if (reduced) {
        current.position.copy(desired.position)
        current.target.copy(desired.target)
      } else {
        current.position.x = THREE.MathUtils.damp(current.position.x, desired.position.x, rate, delta)
        current.position.y = THREE.MathUtils.damp(current.position.y, desired.position.y, rate, delta)
        current.position.z = THREE.MathUtils.damp(current.position.z, desired.position.z, rate, delta)
        current.target.x = THREE.MathUtils.damp(current.target.x, desired.target.x, rate, delta)
        current.target.y = THREE.MathUtils.damp(current.target.y, desired.target.y, rate, delta)
        current.target.z = THREE.MathUtils.damp(current.target.z, desired.target.z, rate, delta)
      }
      camera.position.copy(current.position)
      camera.lookAt(current.target)
      const station = exploring >= 0 ? built[exploring] : null
      if (station?.data.device === 'model' && station.model && current.position.distanceTo(desired.position) < 0.05) {
        controls.target.copy(desired.target)
        const radius = desired.position.distanceTo(desired.target)
        controls.minDistance = radius * 0.45
        controls.maxDistance = radius * 1.7
        controls.enabled = true
      }
    }

    if (exploring >= 0) {
      cooldown = Math.max(0, cooldown - delta)
      emitExplore()
    }
    room.update(reduced ? 0 : delta, current.target.x)
    renderer.render(scene, camera)
  }
  frame = requestAnimationFrame(tick)

  const setExploreIndex = (index: number) => {
    if (exploring < 0) return
    const station = built[exploring]
    const count = station.data.device === 'prints' ? station.build.views.length : station.data.screens.length
    if (count === 0) return
    exploreIndex = ((index % count) + count) % count
    if (station.data.device !== 'prints') showScreen(station, exploreIndex)
    overflow = 0
    emitExplore()
  }

  const leave = () => {
    if (exploring < 0) return
    const station = built[exploring]
    for (const surface of station.build.surfaces) surface.setFull(false)
    controls.enabled = false
    viewTween = null
    exploring = -1
    lastState = ''
    canvas.style.touchAction = 'pan-y'
  }

  return {
    setProgress: (value) => {
      progress = THREE.MathUtils.clamp(value, 0, Math.max(0, built.length - 1))
    },
    intro: () => {
      if (reduced) {
        options.onIntro('done')
        return
      }
      introTime = 0
    },
    skipIntro: () => {
      if (introTime === Infinity) return
      introTime = 5.35
      introPhase = 'travel'
    },
    explore: (index) => {
      const station = built[index]
      if (!station) return
      if (exploring >= 0 && exploring !== index) leave()
      exploring = index
      exploreIndex = station.data.device === 'prints' ? 0 : station.shown
      overflow = 0
      lastState = ''
      if (introTime !== Infinity) {
        introTime = Infinity
        introPhase = 'done'
        options.onIntro('done')
      }
      for (const surface of station.build.surfaces) surface.setFull(true)
      if (station.data.model) loadModel(station)
      canvas.style.touchAction = station.data.device === 'model' ? 'none' : 'pan-y'
      emitExplore()
    },
    leave,
    step: (direction) => {
      if (exploring < 0) return
      const station = built[exploring]
      const surface = station.build.surfaces[0]
      const index = station.data.device === 'prints' ? exploreIndex : surface ? surface.index : 0
      setExploreIndex(index + direction)
    },
    goTo: (index) => setExploreIndex(index),
    wheel: (pixels) => {
      if (exploring < 0) return
      const station = built[exploring]
      if (station.data.device === 'model' || station.data.device === 'card') return
      const screens = pixels / Math.max(400, height)
      const surface = station.build.surfaces[0]
      const leftover = station.data.device === 'prints' || !surface ? screens : surface.scrollBy(screens)
      if (Math.abs(leftover) < 1e-4) {
        overflow = 0
        emitExplore()
        return
      }
      overflow += leftover
      if (cooldown > 0 || Math.abs(overflow) < 0.32) return
      const direction = overflow > 0 ? 1 : -1
      overflow = 0
      cooldown = 0.75
      const index = station.data.device === 'prints' ? exploreIndex : surface ? surface.index : 0
      const count = station.data.device === 'prints' ? station.build.views.length : station.data.screens.length
      const next = index + direction
      if (next < 0 || next >= count) return
      setExploreIndex(next)
    },
    setView: (index) => {
      if (exploring < 0) return
      const station = built[exploring]
      const view = station.data.model?.views[index]
      if (!view || !controls.enabled) return
      const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
      const to = new THREE.Spherical(from.radius, (90 - view.elevation) * DEG, view.azimuth * DEG)
      let turn = to.theta - from.theta
      turn = Math.atan2(Math.sin(turn), Math.cos(turn))
      to.theta = from.theta + turn
      viewTween = { from, to, time: reduced ? 1 : 0 }
    },
    pick: (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect()
      const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1)
      raycaster.setFromCamera(ndc, camera)
      let best: number | null = null
      let bestDistance = Infinity
      const point = new THREE.Vector3()
      built.forEach((station, index) => {
        if (!raycaster.ray.intersectBox(station.box, point)) return
        const distance = point.distanceTo(raycaster.ray.origin)
        if (distance < bestDistance) {
          bestDistance = distance
          best = index
        }
      })
      return best
    },
    setHover: (station) => {
      hover = station
    },
    nudge: (x, y) => {
      pointerTarget.set(reduced ? 0 : x, reduced ? 0 : y)
    },
    relayout: () => undefined,
    dispose: () => {
      disposed = true
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      intersection.disconnect()
      timer.dispose()
      controls.dispose()
      for (const station of built) station.build.dispose()
      for (const resource of loadedResources) resource.dispose()
      room.dispose()
      kit.dispose()
      store.dispose()
      environment.dispose()
      for (const spot of spots) spot.light.dispose()
      key.dispose()
      renderer.dispose()
    },
  }
}
