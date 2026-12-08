import { gsap } from 'gsap'
import * as THREE from 'three'
import { LineMaterial } from 'three/addons/lines/LineMaterial.js'
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js'
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js'
import { mesh } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import land from 'world-atlas/land-110m.json'
import { createMarkers, type GlobeLabelNode } from './globeMarkers'

const RADIUS = 1
const CAMERA_DISTANCE = 4.4
const FILL = 0.9
const BASE_PITCH = 0.36
const BASE_ROLL = -0.12
const START_YAW = -1.65
const AUTO_SPEED = 0.16
const INERTIA_DAMPING = 2.8
const AUTO_RECOVERY = 1.1
const MAX_FLING = 3
const HOVER_SLOW = 0.15
const SLOW_EASE = 4
const LEAN_YAW = 0.22
const LEAN_PITCH = 0.14
const LEAN_EASE = 3
const PITCH_LIMIT = 0.55
const PITCH_RETURN = 1.6
const MAX_STEP_DEGREES = 1.5
const GRATICULE_STEP = 30
const RIM_SEGMENTS = 160

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

export interface GlobeHandle {
  spinIn: () => void
  setLabels: (nodes: GlobeLabelNode[]) => void
  dispose: () => void
}

type Point = [number, number, number]

function toSphere(longitude: number, latitude: number, radius = RADIUS): Point {
  const lambda = THREE.MathUtils.degToRad(longitude)
  const phi = THREE.MathUtils.degToRad(latitude)
  return [radius * Math.cos(phi) * Math.sin(lambda), radius * Math.sin(phi), radius * Math.cos(phi) * Math.cos(lambda)]
}

function pushArc(out: number[], from: [number, number], to: [number, number]) {
  const a = new THREE.Vector3(...toSphere(from[0], from[1]))
  const b = new THREE.Vector3(...toSphere(to[0], to[1]))
  const angle = a.angleTo(b)
  const steps = Math.max(1, Math.ceil(THREE.MathUtils.radToDeg(angle) / MAX_STEP_DEGREES))
  let previous = a.clone()
  for (let step = 1; step <= steps; step += 1) {
    const t = step / steps
    const next =
      angle > 1e-6
        ? a
            .clone()
            .multiplyScalar(Math.sin((1 - t) * angle) / Math.sin(angle))
            .add(b.clone().multiplyScalar(Math.sin(t * angle) / Math.sin(angle)))
        : b.clone()
    out.push(previous.x, previous.y, previous.z, next.x, next.y, next.z)
    previous = next
  }
}

function isSeam(from: [number, number], to: [number, number]) {
  const alongPole = Math.abs(from[1]) > 89.5 && Math.abs(to[1]) > 89.5
  const alongDateLine = Math.abs(from[0]) > 179.5 && Math.abs(to[0]) > 179.5 && Math.sign(from[0]) === Math.sign(to[0])
  return alongPole || alongDateLine
}

function coastlinePositions() {
  const topology = land as unknown as Topology<{ land: GeometryCollection }>
  const lines = mesh(topology, topology.objects.land).coordinates as [number, number][][]
  const out: number[] = []
  for (const line of lines) {
    for (let index = 1; index < line.length; index += 1) {
      const from = line[index - 1]
      const to = line[index]
      if (!isSeam(from, to)) pushArc(out, from, to)
    }
  }
  return out
}

function graticulePositions() {
  const out: number[] = []
  for (let latitude = -60; latitude <= 60; latitude += GRATICULE_STEP) {
    for (let longitude = -180; longitude < 180; longitude += 3) {
      out.push(...toSphere(longitude, latitude), ...toSphere(longitude + 3, latitude))
    }
  }
  for (let longitude = -180; longitude < 180; longitude += GRATICULE_STEP) {
    for (let latitude = -84; latitude < 84; latitude += 3) {
      out.push(...toSphere(longitude, latitude), ...toSphere(longitude, latitude + 3))
    }
  }
  return out
}

function rimPositions() {
  const depth = (RADIUS * RADIUS) / CAMERA_DISTANCE
  const radius = Math.sqrt(RADIUS * RADIUS - depth * depth)
  const out: number[] = []
  for (let index = 0; index < RIM_SEGMENTS; index += 1) {
    const a = (index / RIM_SEGMENTS) * Math.PI * 2
    const b = ((index + 1) / RIM_SEGMENTS) * Math.PI * 2
    out.push(Math.cos(a) * radius, Math.sin(a) * radius, depth, Math.cos(b) * radius, Math.sin(b) * radius, depth)
  }
  return out
}

function lines(positions: number[], material: LineMaterial, renderOrder: number) {
  const geometry = new LineSegmentsGeometry()
  geometry.setPositions(positions)
  const object = new LineSegments2(geometry, material)
  object.renderOrder = renderOrder
  return object
}

function accentColour(host: HTMLElement) {
  const value = getComputedStyle(host).getPropertyValue('--color-accent').trim()
  return new THREE.Color(value || '#ff641c')
}

export function createGlobe(canvas: HTMLCanvasElement, host: HTMLElement): GlobeHandle {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20)
  const visibleHalfAngle = Math.asin(RADIUS / CAMERA_DISTANCE) / FILL
  camera.fov = THREE.MathUtils.radToDeg(visibleHalfAngle * 2)
  camera.position.set(0, 0, CAMERA_DISTANCE)
  camera.lookAt(0, 0, 0)

  const colour = accentColour(host)
  const coastMaterial = new LineMaterial({ color: colour, linewidth: 1.5 })
  const coastBackMaterial = new LineMaterial({
    color: colour,
    linewidth: 1,
    transparent: true,
    opacity: 0.12,
    depthTest: false,
    depthWrite: false,
  })
  const gridMaterial = new LineMaterial({ color: colour, linewidth: 1, transparent: true, opacity: 0.3, depthWrite: false })
  const rimMaterial = new LineMaterial({ color: colour, linewidth: 1.6 })
  const materials = [coastMaterial, coastBackMaterial, gridMaterial, rimMaterial]

  const coast = coastlinePositions()
  const tilt = new THREE.Group()
  const spin = new THREE.Group()
  spin.add(lines(coast, coastBackMaterial, 0), lines(graticulePositions(), gridMaterial, 3), lines(coast, coastMaterial, 2))
  tilt.add(spin)
  const markers = createMarkers(spin, camera, colour)

  const occluderGeometry = new THREE.SphereGeometry(RADIUS * 0.996, 72, 48)
  const occluderMaterial = new THREE.MeshBasicMaterial({ colorWrite: false })
  const occluder = new THREE.Mesh(occluderGeometry, occluderMaterial)
  occluder.renderOrder = 1

  const rim = lines(rimPositions(), rimMaterial, 4)
  scene.add(tilt, occluder, rim)

  const motionQuery = window.matchMedia(REDUCED_MOTION)
  let still = motionQuery.matches
  let yaw = START_YAW
  let velocity = 0
  let auto = 1
  let slow = 1
  let wasHovering = false
  let dragPitch = 0
  let dragging = false
  let lastX = 0
  let lastY = 0
  let lastTime = 0
  const lean = { x: 0, y: 0, targetX: 0, targetY: 0 }
  let visible = true
  let dirty = true
  let width = 0
  let height = 0

  const resize = () => {
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    for (const material of materials) material.resolution.set(width, height)
    markers.setResolution(width, height)
    dirty = true
  }

  const apply = () => {
    spin.rotation.y = yaw
    tilt.rotation.set(BASE_PITCH + dragPitch + lean.y * LEAN_PITCH, lean.x * LEAN_YAW, BASE_ROLL, 'XYZ')
  }

  const tick = (_time: number, deltaMs: number) => {
    if (!visible) return
    const dt = Math.min(deltaMs / 1000, 0.05)
    if (!still) {
      if (!dragging) {
        velocity *= Math.exp(-INERTIA_DAMPING * dt)
        auto = Math.min(1, auto + dt / AUTO_RECOVERY)
        slow += ((markers.hovering() ? HOVER_SLOW : 1) - slow) * (1 - Math.exp(-SLOW_EASE * dt))
        yaw += (velocity + AUTO_SPEED * auto * auto * slow) * dt
        dragPitch *= Math.exp(-PITCH_RETURN * dt)
      }
      const ease = 1 - Math.exp(-LEAN_EASE * dt)
      lean.x += (lean.targetX - lean.x) * ease
      lean.y += (lean.targetY - lean.y) * ease
      dirty = true
    }
    const hovering = markers.hovering()
    if (hovering !== wasHovering) {
      wasHovering = hovering
      dirty = true
    }
    if (!dirty) return
    apply()
    markers.update(dt, still, width, height)
    renderer.render(scene, camera)
    dirty = false
  }

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return
    dragging = true
    velocity = 0
    auto = 0
    lastX = event.clientX
    lastY = event.clientY
    lastTime = event.timeStamp
    host.setPointerCapture(event.pointerId)
    host.dataset.dragging = ''
    markers.clearHover()
  }
  const onPointerMove = (event: PointerEvent) => {
    if (!dragging) return
    const dx = event.clientX - lastX
    const dy = event.clientY - lastY
    const elapsed = Math.max((event.timeStamp - lastTime) / 1000, 1 / 240)
    const turn = (dx / Math.max(width, 1)) * Math.PI
    yaw += turn
    dragPitch = THREE.MathUtils.clamp(dragPitch + (dy / Math.max(height, 1)) * Math.PI * 0.6, -PITCH_LIMIT, PITCH_LIMIT)
    velocity = THREE.MathUtils.lerp(velocity, turn / elapsed, 0.5)
    lastX = event.clientX
    lastY = event.clientY
    lastTime = event.timeStamp
    dirty = true
  }
  const onPointerUp = (event: PointerEvent) => {
    if (!dragging) return
    dragging = false
    if (event.timeStamp - lastTime > 80 || still) velocity = 0
    velocity = THREE.MathUtils.clamp(velocity, -MAX_FLING, MAX_FLING)
    if (host.hasPointerCapture(event.pointerId)) host.releasePointerCapture(event.pointerId)
    delete host.dataset.dragging
  }
  const onWindowMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || still) return
    lean.targetX = event.clientX / window.innerWidth - 0.5
    lean.targetY = event.clientY / window.innerHeight - 0.5
  }
  const onMotionChange = () => {
    still = motionQuery.matches
    velocity = 0
    if (still) {
      lean.x = lean.y = lean.targetX = lean.targetY = 0
      dragPitch = 0
    }
    dirty = true
  }

  host.addEventListener('pointerdown', onPointerDown)
  host.addEventListener('pointermove', onPointerMove)
  host.addEventListener('pointerup', onPointerUp)
  host.addEventListener('pointercancel', onPointerUp)
  window.addEventListener('pointermove', onWindowMove, { passive: true })
  motionQuery.addEventListener('change', onMotionChange)

  const sizeObserver = new ResizeObserver(resize)
  sizeObserver.observe(canvas)
  const viewObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    dirty = true
  })
  viewObserver.observe(canvas)

  resize()
  apply()
  gsap.ticker.add(tick)
  void document.fonts.ready.then(() => {
    markers.measure()
    dirty = true
  })

  return {
    spinIn: () => {
      if (still || dragging) return
      velocity = 2.6
    },
    setLabels: (nodes) => {
      markers.setNodes(nodes)
      dirty = true
    },
    dispose: () => {
      gsap.ticker.remove(tick)
      sizeObserver.disconnect()
      viewObserver.disconnect()
      host.removeEventListener('pointerdown', onPointerDown)
      host.removeEventListener('pointermove', onPointerMove)
      host.removeEventListener('pointerup', onPointerUp)
      host.removeEventListener('pointercancel', onPointerUp)
      window.removeEventListener('pointermove', onWindowMove)
      motionQuery.removeEventListener('change', onMotionChange)
      markers.dispose()
      scene.traverse((object) => {
        if (object instanceof LineSegments2) object.geometry.dispose()
      })
      for (const material of materials) material.dispose()
      occluderGeometry.dispose()
      occluderMaterial.dispose()
      renderer.dispose()
      delete host.dataset.dragging
    },
  }
}
