import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const isMesh = (node: THREE.Object3D): node is THREE.Mesh => node instanceof THREE.Mesh

export interface ModelSceneOptions {
  url: string
  tone: 'studio' | 'glass'
  autoRotate: boolean
  onProgress: (ratio: number) => void
}

export interface ModelSceneApi {
  setView: (azimuth: number, elevation: number) => void
  setWireframe: (enabled: boolean) => void
  setAutoRotate: (enabled: boolean) => void
  setScrollYaw: (radians: number) => void
  setBuild: (progress: number, color: string) => void
  zoom: (factor: number) => void
  reset: () => void
  setActive: (active: boolean) => void
  dispose: () => void
}

const DEG = Math.PI / 180
const DEFAULT_VIEW = { azimuth: 35, elevation: 18 }

function createBackdrop() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const context = canvas.getContext('2d')
  if (context) {
    const glow = context.createRadialGradient(256, 200, 10, 256, 256, 380)
    glow.addColorStop(0, '#3a2a22')
    glow.addColorStop(0.35, '#1b1f27')
    glow.addColorStop(1, '#07080a')
    context.fillStyle = glow
    context.fillRect(0, 0, 512, 512)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export async function createModelScene(host: HTMLElement, options: ModelSceneOptions): Promise<ModelSceneApi> {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = options.tone === 'glass' ? 1.05 : 1.15
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.domElement.setAttribute('aria-hidden', 'true')
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const backdrop = options.tone === 'glass' ? createBackdrop() : null
  if (backdrop) scene.background = backdrop
  const pmrem = new THREE.PMREMGenerator(renderer)
  const environment = new RoomEnvironment()
  const envTexture = pmrem.fromScene(environment, 0.04).texture
  scene.environment = envTexture
  scene.environmentIntensity = options.tone === 'glass' ? 0.9 : 0.75

  const key = new THREE.DirectionalLight(0xffffff, options.tone === 'glass' ? 1.6 : 2.2)
  key.position.set(4, 7, 5)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.bias = -0.0004
  scene.add(key)
  const rim = new THREE.DirectionalLight(0xff8a4c, options.tone === 'glass' ? 1.4 : 0.9)
  rim.position.set(-5, 3, -6)
  scene.add(rim)

  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 200)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.enableZoom = false
  controls.enablePan = false
  controls.autoRotate = options.autoRotate
  controls.autoRotateSpeed = 1.1
  controls.minPolarAngle = 8 * DEG
  controls.maxPolarAngle = 92 * DEG
  renderer.domElement.style.touchAction = 'pan-y'

  const pivot = new THREE.Group()
  scene.add(pivot)

  const loader = new GLTFLoader()
  const gltf = await loader.loadAsync(options.url, (event) => {
    if (event.total > 0) options.onProgress(event.loaded / event.total)
  })
  const model = gltf.scene
  model.traverse((node) => {
    if (node instanceof THREE.Mesh) {
      node.castShadow = true
      node.receiveShadow = true
    }
  })

  const box = new THREE.Box3().setFromObject(model)
  const sphere = box.getBoundingSphere(new THREE.Sphere())
  model.position.sub(new THREE.Vector3(sphere.center.x, box.min.y, sphere.center.z))
  pivot.add(model)

  const radius = sphere.radius
  const target = new THREE.Vector3(0, (box.max.y - box.min.y) * 0.45, 0)
  controls.target.copy(target)

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 3, 48),
    new THREE.ShadowMaterial({ opacity: options.tone === 'glass' ? 0.45 : 0.32 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.001
  ground.receiveShadow = true
  scene.add(ground)

  key.position.copy(new THREE.Vector3(4, 7, 5).normalize().multiplyScalar(radius * 6))
  key.shadow.camera.left = -radius * 2
  key.shadow.camera.right = radius * 2
  key.shadow.camera.top = radius * 2
  key.shadow.camera.bottom = -radius * 2
  key.shadow.camera.near = radius * 0.5
  key.shadow.camera.far = radius * 14
  key.shadow.camera.updateProjectionMatrix()

  const baseDistance = (radius / Math.sin((camera.fov * DEG) / 2)) * 0.92
  controls.minDistance = baseDistance * 0.55
  controls.maxDistance = baseDistance * 1.8
  camera.near = radius / 100
  camera.far = radius * 40
  camera.updateProjectionMatrix()

  const placeCamera = (azimuth: number, elevation: number, distance: number) => {
    const offset = new THREE.Vector3().setFromSphericalCoords(distance, (90 - elevation) * DEG, azimuth * DEG)
    camera.position.copy(target).add(offset)
    camera.lookAt(target)
  }
  placeCamera(DEFAULT_VIEW.azimuth, DEFAULT_VIEW.elevation, baseDistance)
  controls.update()

  let build: {
    solidPlane: THREE.Plane
    wirePlane: THREE.Plane
    wires: THREE.Mesh[]
    material: THREE.MeshBasicMaterial
    scanner: THREE.Mesh
  } | null = null

  const ensureBuild = (color: string) => {
    if (build) return build
    renderer.localClippingEnabled = true
    const solidPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)
    const wirePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color),
      wireframe: true,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      clippingPlanes: [wirePlane],
    })
    const wires: THREE.Mesh[] = []
    const meshes: THREE.Mesh[] = []
    model.traverse((node) => {
      if (isMesh(node)) meshes.push(node)
    })
    meshes.forEach((mesh) => {
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      materials.forEach((item: THREE.Material) => {
        item.clippingPlanes = [solidPlane]
        item.clipShadows = true
        item.needsUpdate = true
      })
      const wire = new THREE.Mesh(mesh.geometry, material)
      wire.renderOrder = 2
      mesh.add(wire)
      wires.push(wire)
    })
    const scanner = new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.8, radius * 0.815, 96),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color),
        transparent: true,
        opacity: 0.6,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    )
    scanner.rotation.x = -Math.PI / 2
    scene.add(scanner)
    build = { solidPlane, wirePlane, wires, material, scanner }
    return build
  }

  let tween: { from: THREE.Spherical; to: THREE.Spherical; start: number; duration: number } | null = null
  let scrollYaw = 0
  let currentYaw = 0
  let running = false

  const resize = () => {
    const width = host.clientWidth
    const height = host.clientHeight
    if (width === 0 || height === 0) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(host)
  resize()

  const currentSpherical = () => new THREE.Spherical().setFromVector3(camera.position.clone().sub(target))

  const animateTo = (spherical: THREE.Spherical) => {
    const from = currentSpherical()
    let delta = spherical.theta - from.theta
    delta = Math.atan2(Math.sin(delta), Math.cos(delta))
    const to = new THREE.Spherical(spherical.radius, spherical.phi, from.theta + delta)
    tween = { from, to, start: performance.now(), duration: 1100 }
  }

  const ease = (t: number) => 1 - Math.pow(1 - t, 4)

  const frame = () => {
    if (tween) {
      const t = Math.min(1, (performance.now() - tween.start) / tween.duration)
      const k = ease(t)
      const s = new THREE.Spherical(
        THREE.MathUtils.lerp(tween.from.radius, tween.to.radius, k),
        THREE.MathUtils.lerp(tween.from.phi, tween.to.phi, k),
        THREE.MathUtils.lerp(tween.from.theta, tween.to.theta, k),
      )
      camera.position.copy(target).add(new THREE.Vector3().setFromSpherical(s))
      camera.lookAt(target)
      if (t >= 1) tween = null
    }
    currentYaw += (scrollYaw - currentYaw) * 0.08
    pivot.rotation.y = currentYaw
    controls.update()
    renderer.render(scene, camera)
  }

  const interrupt = () => {
    tween = null
  }
  controls.addEventListener('start', interrupt)

  const setActive = (active: boolean) => {
    if (active === running) return
    running = active
    renderer.setAnimationLoop(active ? frame : null)
  }

  return {
    setView(azimuth, elevation) {
      const distance = currentSpherical().radius
      animateTo(new THREE.Spherical(distance, (90 - elevation) * DEG, azimuth * DEG))
    },
    setWireframe(enabled) {
      model.traverse((node) => {
        if (!(node instanceof THREE.Mesh)) return
        const materials = Array.isArray(node.material) ? node.material : [node.material]
        materials.forEach((material: THREE.Material) => {
          if (material instanceof THREE.MeshStandardMaterial || material instanceof THREE.MeshBasicMaterial) {
            material.wireframe = enabled
          }
        })
      })
    },
    setAutoRotate(enabled) {
      controls.autoRotate = enabled
    },
    setScrollYaw(radians) {
      scrollYaw = radians
    },
    setBuild(progress, color) {
      const state = ensureBuild(color)
      const top = box.max.y - box.min.y
      const height = THREE.MathUtils.lerp(-0.001, top + 0.001, THREE.MathUtils.clamp(progress, 0, 1))
      state.solidPlane.constant = height
      state.wirePlane.constant = -height
      state.scanner.position.y = height
      state.scanner.visible = progress > 0.001 && progress < 0.999
      state.material.opacity = 0.55 * (1 - Math.max(0, progress - 0.85) / 0.15)
    },
    zoom(factor) {
      const current = currentSpherical()
      const radiusNext = THREE.MathUtils.clamp(current.radius * factor, controls.minDistance, controls.maxDistance)
      animateTo(new THREE.Spherical(radiusNext, current.phi, current.theta))
    },
    reset() {
      animateTo(
        new THREE.Spherical(baseDistance, (90 - DEFAULT_VIEW.elevation) * DEG, DEFAULT_VIEW.azimuth * DEG),
      )
    },
    setActive,
    dispose() {
      setActive(false)
      resizeObserver.disconnect()
      controls.removeEventListener('start', interrupt)
      controls.dispose()
      scene.traverse((node) => {
        if (node instanceof THREE.Mesh) {
          const mesh = node as THREE.Mesh<THREE.BufferGeometry, THREE.Material | THREE.Material[]>
          mesh.geometry.dispose()
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
          materials.forEach((material: THREE.Material) => {
            Object.values(material).forEach((value) => {
              if (value instanceof THREE.Texture) value.dispose()
            })
            material.dispose()
          })
        }
      })
      backdrop?.dispose()
      envTexture.dispose()
      environment.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    },
  }
}
