import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import * as THREE from 'three'
import { createOrbGeometry } from './geometry'
import styles from './GlossyOrb.module.css'
import { buildOrbEnvironment, createOrbShellMaterials } from './material'

export interface GlossyOrbHandle {
  resetView: () => void
  setSpin: (radians: number) => void
}

export interface GlossyOrbProps {
  autoRotate?: boolean
  rotationSpeed?: number
  float?: boolean
  interactive?: boolean
  decorative?: boolean
  label?: string
  className?: string
  onUnavailable?: () => void
  ref?: Ref<GlossyOrbHandle>
}

const FOV = 30
const BASE_DISTANCE = 4.6
const ZOOM_RANGE: [number, number] = [0.55, 1.9]
const DRAG_SPEED = 0.0065
const INERTIA_DECAY = 3.2
const KEY_STEP = 0.18
const RESET_SECONDS = 0.9

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

export function GlossyOrb({
  autoRotate = true,
  rotationSpeed = 0.32,
  float = true,
  interactive = true,
  decorative = false,
  label = 'Clear glass orb with orange and silver reflections',
  className,
  onUnavailable,
  ref,
}: GlossyOrbProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const optionsRef = useRef({ autoRotate, rotationSpeed, float })
  const resetRef = useRef<() => void>(() => {})
  const externalSpinRef = useRef<number | null>(null)
  const onUnavailableRef = useRef(onUnavailable)

  useEffect(() => {
    optionsRef.current = { autoRotate, rotationSpeed, float }
    onUnavailableRef.current = onUnavailable
  })

  useImperativeHandle(
    ref,
    () => ({
      resetView: () => resetRef.current(),
      setSpin: (radians: number) => {
        externalSpinRef.current = radians
      },
    }),
    [],
  )

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      onUnavailableRef.current?.()
      return undefined
    }
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.NeutralToneMapping
    renderer.toneMappingExposure = 1
    const canvas = renderer.domElement
    canvas.className = styles.canvas
    canvas.setAttribute('aria-hidden', 'true')
    canvas.style.touchAction = interactive ? 'none' : 'pan-y'
    container.appendChild(canvas)

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const scene = new THREE.Scene()
    const environment = buildOrbEnvironment(renderer)
    scene.environment = environment.texture
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50)
    camera.position.set(0, 0, BASE_DISTANCE)

    const geometry = createOrbGeometry()
    const materials = createOrbShellMaterials()
    const farWall = new THREE.Mesh(geometry, materials.back)
    const nearWall = new THREE.Mesh(geometry, materials.front)
    farWall.renderOrder = 0
    nearWall.renderOrder = 1
    nearWall.name = 'GlossyOrb'
    const turntable = new THREE.Group()
    const holder = new THREE.Group()
    turntable.add(farWall, nearWall)
    holder.add(turntable)
    scene.add(holder)

    let zoom = 1
    let targetZoom = 1
    const velocity = { x: 0, y: 0 }
    const pointers = new Map<number, { x: number; y: number }>()
    let pinchDistance = 0
    let dragging = false
    let reset: { from: THREE.Quaternion; zoom: number; start: number } | null = null

    const yAxis = new THREE.Vector3(0, 1, 0)
    const xAxis = new THREE.Vector3(1, 0, 0)
    const turn = new THREE.Quaternion()
    const rotateBy = (aroundY: number, aroundX: number) => {
      turn.setFromAxisAngle(yAxis, aroundY)
      turntable.quaternion.premultiply(turn)
      turn.setFromAxisAngle(xAxis, aroundX)
      turntable.quaternion.premultiply(turn)
    }
    const clampZoom = (value: number) => THREE.MathUtils.clamp(value, ZOOM_RANGE[0], ZOOM_RANGE[1])

    resetRef.current = () => {
      velocity.x = 0
      velocity.y = 0
      reset = { from: turntable.quaternion.clone(), zoom, start: performance.now() }
      targetZoom = 1
    }

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return
      canvas.setPointerCapture(event.pointerId)
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      dragging = true
      reset = null
      velocity.x = 0
      velocity.y = 0
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()]
        pinchDistance = Math.hypot(a.x - b.x, a.y - b.y)
      }
    }
    let lastMove = performance.now()
    const onPointerMove = (event: PointerEvent) => {
      const previous = pointers.get(event.pointerId)
      if (!previous) return
      const current = { x: event.clientX, y: event.clientY }
      pointers.set(event.pointerId, current)
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()]
        const distance = Math.hypot(a.x - b.x, a.y - b.y)
        if (pinchDistance > 0) targetZoom = clampZoom(targetZoom * (distance / pinchDistance))
        pinchDistance = distance
        return
      }
      const dx = (current.x - previous.x) * DRAG_SPEED
      const dy = (current.y - previous.y) * DRAG_SPEED
      rotateBy(dx, dy)
      const now = performance.now()
      const dt = Math.max(0.008, (now - lastMove) / 1000)
      lastMove = now
      velocity.x = THREE.MathUtils.lerp(velocity.x, dx / dt, 0.5)
      velocity.y = THREE.MathUtils.lerp(velocity.y, dy / dt, 0.5)
    }
    const onPointerUp = (event: PointerEvent) => {
      pointers.delete(event.pointerId)
      if (pointers.size < 2) pinchDistance = 0
      if (pointers.size === 0) {
        dragging = false
        if (performance.now() - lastMove > 90) {
          velocity.x = 0
          velocity.y = 0
        }
      }
    }
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      targetZoom = clampZoom(targetZoom * Math.exp(event.deltaY * 0.0012))
    }
    const onKeyDown = (event: KeyboardEvent) => {
      const keys: Record<string, () => void> = {
        ArrowLeft: () => rotateBy(-KEY_STEP, 0),
        ArrowRight: () => rotateBy(KEY_STEP, 0),
        ArrowUp: () => rotateBy(0, -KEY_STEP),
        ArrowDown: () => rotateBy(0, KEY_STEP),
        '+': () => (targetZoom = clampZoom(targetZoom * 0.85)),
        '=': () => (targetZoom = clampZoom(targetZoom * 0.85)),
        '-': () => (targetZoom = clampZoom(targetZoom / 0.85)),
        '0': () => resetRef.current(),
      }
      const action = keys[event.key]
      if (!action) return
      event.preventDefault()
      reset = null
      action()
    }

    if (interactive) {
      canvas.addEventListener('pointerdown', onPointerDown)
      canvas.addEventListener('pointermove', onPointerMove)
      canvas.addEventListener('pointerup', onPointerUp)
      canvas.addEventListener('pointercancel', onPointerUp)
      canvas.addEventListener('wheel', onWheel, { passive: false })
      container.addEventListener('keydown', onKeyDown)
    }

    const resize = () => {
      const width = Math.max(1, container.clientWidth)
      const height = Math.max(1, container.clientHeight)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.userData.fit = Math.max(1, 1 / camera.aspect)
      camera.updateProjectionMatrix()
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)
    resize()

    let frame = 0
    let last = performance.now()
    let elapsed = 0
    let onScreen = true
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      elapsed += dt
      const { autoRotate: spin, rotationSpeed: speed, float: bob } = optionsRef.current

      const externalSpin = externalSpinRef.current
      if (externalSpin !== null) {
        turntable.quaternion.setFromAxisAngle(yAxis, externalSpin)
      } else if (reset) {
        const t = Math.min(1, (now - reset.start) / (RESET_SECONDS * 1000))
        turntable.quaternion.slerpQuaternions(reset.from, new THREE.Quaternion(), easeInOut(t))
        zoom = THREE.MathUtils.lerp(reset.zoom, 1, easeInOut(t))
        targetZoom = 1
        if (t >= 1) reset = null
      } else if (!dragging) {
        const decay = Math.exp(-INERTIA_DECAY * dt)
        velocity.x *= decay
        velocity.y *= decay
        rotateBy(velocity.x * dt, velocity.y * dt)
        if (spin && !reducedMotion) rotateBy(speed * dt, 0)
      }

      if (!reset) zoom = THREE.MathUtils.damp(zoom, targetZoom, 8, dt)
      camera.position.z = BASE_DISTANCE * zoom * (camera.userData.fit as number)

      if (bob && !reducedMotion) {
        holder.position.y = Math.sin(elapsed * 0.9) * 0.045
        holder.rotation.z = Math.sin(elapsed * 0.6) * 0.025
        holder.rotation.x = Math.sin(elapsed * 0.7 + 1) * 0.02
      } else {
        holder.position.y = THREE.MathUtils.damp(holder.position.y, 0, 4, dt)
      }

      scene.environmentRotation.setFromQuaternion(turntable.quaternion)

      renderer.render(scene, camera)
    }
    const start = () => {
      if (frame || !onScreen || document.hidden) return
      last = performance.now()
      frame = requestAnimationFrame(loop)
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      if (onScreen) start()
      else stop()
    })
    visibility.observe(container)
    const onVisibilityChange = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVisibilityChange)
    start()

    return () => {
      stop()
      visibility.disconnect()
      resizeObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerUp)
      canvas.removeEventListener('wheel', onWheel)
      container.removeEventListener('keydown', onKeyDown)
      resetRef.current = () => {}
      geometry.dispose()
      materials.front.dispose()
      materials.back.dispose()
      environment.dispose()
      renderer.dispose()
      canvas.remove()
    }
  }, [interactive])

  return (
    <div
      ref={containerRef}
      className={`${styles.root} ${className ?? ''}`}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative || undefined}
      aria-label={
        decorative
          ? undefined
          : interactive
            ? `${label}. Drag or use the arrow keys to rotate; scroll, pinch or +/- to zoom.`
            : label
      }
      tabIndex={interactive && !decorative ? 0 : undefined}
      data-interactive={interactive || undefined}
    />
  )
}
