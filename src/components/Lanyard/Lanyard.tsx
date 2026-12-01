/*
 * Interactive 3D lanyard: an ID card hanging from an elastic strap that can be
 * grabbed, dragged, and swung.
 *
 * Adapted from the React Bits "Lanyard" component by David Haz
 * (https://reactbits.dev/components/lanyard), MIT + Commons Clause license —
 * see THIRD_PARTY_NOTICES.md. The physics, strap rendering, dragging, and
 * render loop follow the original. Changes for this portfolio:
 * - the card is a glass holder whose face is supplied artwork (with
 *   decorations that extend past the card and move with it);
 * - brand-tinted reflections, a glass edge, and a reflective cover layer;
 * - framing is driven from outside (`setProgress`) so the strap stays
 *   attached to the top edge while the card rises and shrinks on scroll;
 * - a start signal (`active`) and an entrance swing, no tap-to-flip, and
 *   touch handling that never blocks page scrolling.
 */
import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import * as THREE from 'three'
import styles from './Lanyard.module.css'
import {
  JOINTS,
  configureSimulation,
  createSimulation,
  physicsFor,
  placeHanging,
  stepSimulation,
  type CardLayout,
} from './physics'
import {
  BAND_BEND,
  BAND_COLUMNS,
  buildBandGeometry,
  buildEnvironment,
  buildHolderFace,
  buildHolderGeometry,
  buildWeaveTexture,
  type HolderShape,
} from './scene'

export interface LanyardHandle {
  /** Re-frames the scene for an external progress value (for example scroll progress, 0–1). */
  setProgress: (progress: number) => void
}

export interface LanyardArtwork {
  front: HTMLCanvasElement
  back: HTMLCanvasElement
  strap: HTMLCanvasElement
}

export interface LanyardConfig {
  /** Glass holder (the grabbable card), in world units. */
  holder: HolderShape
  /** Artwork plane size and its centre offset from the holder centre, in world units. */
  face: { width: number; height: number; offsetX: number; offsetY: number }
  /** Height of the strap's attachment point above the holder centre (world units). */
  hangY: number
  /** Strap width (world units). */
  strapWidth: number
  /** World units per design pixel. */
  worldPerDesignPx: number
  /** Distance from the viewport's top edge to the attachment point at rest (design px). */
  hangDesignY: number
  /** How far above the top edge the strap is anchored (design px), so it always enters from off-screen. */
  anchorAboveDesignPx: number
  /** CSS pixels per design pixel for a viewport size and progress. */
  scaleFor: (width: number, height: number, progress: number) => number
}

interface LanyardProps {
  artwork: LanyardArtwork
  config: LanyardConfig
  /** The card stays still until this turns true, then swings into place. */
  active: boolean
  ref?: Ref<LanyardHandle>
  className?: string
  /** Called when WebGL cannot be started, so the caller can show a fallback. */
  onUnavailable?: () => void
}

const FOV = 24
/** Gold eyelet and clamp sizes from the original, used to fold the strap's end into the ring. */
const EYELET_RADIUS = 0.036
const CLAMP_BODY = 0.15
const SAMPLES = 72
/** Idle sway and swing feel (React Bits settings, 0–1). */
const SETTINGS = { gravity: 1, damping: 0.5, elasticity: 0.5, breeze: 0.35 } as const
/** Expected strap stretch under the card's weight, so the card rests where the design puts it. */
const SAG = 0.03

const makeCanvasTexture = (canvas: HTMLCanvasElement, anisotropy: number) => {
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = anisotropy
  return texture
}

export function Lanyard({ artwork, config, active, ref, className, onUnavailable }: LanyardProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef(0)
  const reframeRef = useRef<(() => void) | null>(null)
  const launchRef = useRef<(() => void) | null>(null)
  const activeRef = useRef(active)
  const onUnavailableRef = useRef(onUnavailable)

  useEffect(() => {
    onUnavailableRef.current = onUnavailable
  }, [onUnavailable])

  useImperativeHandle(
    ref,
    () => ({
      setProgress(progress) {
        progressRef.current = progress
        reframeRef.current?.()
      },
    }),
    [],
  )

  useEffect(() => {
    activeRef.current = active
    if (active) {
      launchRef.current?.()
    }
  }, [active])

  useEffect(() => {
    const container = containerRef.current
    if (!container) {
      return undefined
    }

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
    const canvas = renderer.domElement
    canvas.className = styles.canvas
    canvas.setAttribute('aria-hidden', 'true')
    // Vertical swipes always scroll the page; horizontal drags move the card.
    canvas.style.touchAction = 'pan-y'
    container.appendChild(canvas)

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const physics = physicsFor({ ...SETTINGS, breeze: reducedMotion ? 0 : SETTINGS.breeze })
    const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())

    const scene = new THREE.Scene()
    const environment = buildEnvironment(renderer)
    scene.environment = environment.texture
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 400)
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6)
    keyLight.position.set(-2.5, 4, 6)
    const fillLight = new THREE.DirectionalLight('#d387fe', 0.5)
    fillLight.position.set(3, -1, 4)
    scene.add(keyLight, fillLight)

    // ---- Card: artwork faces, glass edge, and reflective cover layers ----
    const { holder, face } = config
    const frontTexture = makeCanvasTexture(artwork.front, anisotropy)
    const backTexture = makeCanvasTexture(artwork.back, anisotropy)
    const faceMaterial = (map: THREE.Texture) =>
      new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false })
    const frontMaterial = faceMaterial(frontTexture)
    const backMaterial = faceMaterial(backTexture)

    // Only the bevelled sides of the slab are drawn: they read as the holder's glass edge.
    const hiddenCaps = new THREE.MeshBasicMaterial({ visible: false })
    const glassEdge = new THREE.MeshPhysicalMaterial({
      color: '#d387fe',
      roughness: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.6,
      envMapIntensity: 1.6,
    })
    // Black with additive blending: only the moving reflections are added on top of the artwork.
    const glassCover = new THREE.MeshPhysicalMaterial({
      color: 0x000000,
      roughness: 0.14,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.1,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const planeGeometry = new THREE.PlaneGeometry(face.width, face.height)
    planeGeometry.translate(face.offsetX, face.offsetY, 0)
    const slabGeometry = buildHolderGeometry(holder)
    const coverGeometry = buildHolderFace(holder)
    const surface = holder.depth / 2 + 0.002

    const slab = new THREE.Mesh(slabGeometry, [hiddenCaps, glassEdge])
    const frontFace = new THREE.Mesh(planeGeometry, frontMaterial)
    frontFace.position.z = surface
    const frontCover = new THREE.Mesh(coverGeometry, glassCover)
    frontCover.position.z = surface + 0.001
    const backFace = new THREE.Mesh(planeGeometry, backMaterial)
    backFace.rotation.y = Math.PI
    backFace.position.z = -surface
    const backCover = new THREE.Mesh(coverGeometry, glassCover)
    backCover.rotation.y = Math.PI
    backCover.position.z = -surface - 0.001
    slab.renderOrder = 1
    frontFace.renderOrder = 2
    backFace.renderOrder = 2
    frontCover.renderOrder = 3
    backCover.renderOrder = 3

    const cardGroup = new THREE.Group()
    cardGroup.add(slab, backFace, backCover, frontFace, frontCover)
    scene.add(cardGroup)

    // ---- Strap ----
    const strapTexture = makeCanvasTexture(artwork.strap, anisotropy)
    strapTexture.wrapS = THREE.ClampToEdgeWrapping
    strapTexture.wrapT = THREE.MirroredRepeatWrapping
    const tileRatio = artwork.strap.height / artwork.strap.width
    const weave = buildWeaveTexture()
    weave.repeat.set(2, 2 * tileRatio)
    const bandMaterial = new THREE.MeshPhysicalMaterial({
      map: strapTexture,
      normalMap: weave,
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughness: 0.55,
      sheen: 1,
      sheenRoughness: 0.4,
      sheenColor: new THREE.Color('#b57cff'),
      side: THREE.DoubleSide,
    })
    const bandGeometry = buildBandGeometry(SAMPLES)
    const band = new THREE.Mesh(bandGeometry, bandMaterial)
    band.frustumCulled = false
    scene.add(band)

    // ---- Simulation ----
    const layout: CardLayout = {
      width: holder.width,
      height: holder.height,
      depth: holder.depth,
      hangY: config.hangY,
    }
    const sim = createSimulation()
    const view = { width: 1, height: 1 }
    const W = config.worldPerDesignPx
    const topEdgeY = -config.anchorAboveDesignPx * W
    sim.anchor.set(0, 0, 0)
    configureSimulation(sim, layout, (config.anchorAboveDesignPx + config.hangDesignY) * W - SAG)
    placeHanging(sim, layout, false)

    /** Keeps the anchor just above the top edge while the card scales with `progress`. */
    const frameView = () => {
      const scale = config.scaleFor(view.width, view.height, progressRef.current)
      const visibleHeight = (view.height * W) / scale
      const cameraY = topEdgeY - visibleHeight / 2
      camera.aspect = view.width / view.height
      camera.position.set(0, cameraY, visibleHeight / 2 / Math.tan((FOV * Math.PI) / 360))
      camera.lookAt(0, cameraY, 0)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
    }

    // ---- Strap geometry (React Bits) ----
    const controls: THREE.Vector3[] = []
    const mouth = new THREE.Vector3()
    const tuck = new THREE.Vector3()
    const curve = new THREE.CatmullRomCurve3(controls, false, 'centripetal')
    const points = Array.from({ length: SAMPLES }, () => new THREE.Vector3())
    const sides = Array.from({ length: SAMPLES }, () => new THREE.Vector3())
    const bends = BAND_BEND.map((angle): [number, number] => [Math.cos(angle), Math.sin(angle)])
    const work = {
      tangent: new THREE.Vector3(),
      toCamera: new THREE.Vector3(),
      up: new THREE.Vector3(),
      across: new THREE.Vector3(),
      facing: new THREE.Vector3(),
      fallback: new THREE.Vector3(1, 0, 0),
    }

    const updateBand = () => {
      const hang = sim.nodes[JOINTS]
      const reach = EYELET_RADIUS + CLAMP_BODY + 0.05
      let guide = JOINTS - 1
      while (guide > 0 && sim.nodes[guide].distanceTo(hang) < reach * 1.1) guide--
      const axis = work.up.subVectors(sim.nodes[guide], hang)
      if (axis.lengthSq() < 1e-8) axis.set(0, 1, 0).applyQuaternion(sim.body.quaternion)
      axis.normalize()
      mouth.copy(hang).addScaledVector(axis, reach)
      tuck.copy(hang).addScaledVector(axis, EYELET_RADIUS + CLAMP_BODY * 0.35)
      controls.length = 0
      for (let i = 0; i <= guide; i++) controls.push(sim.nodes[i])
      controls.push(mouth, tuck)
      curve.updateArcLengths()
      for (let i = 0; i < SAMPLES; i++) curve.getPointAt(i / (SAMPLES - 1), points[i])
      const length = curve.getLength()
      const held = 1 - mouth.distanceTo(tuck) / Math.max(length, 0.001)
      const position = bandGeometry.getAttribute('position')
      const normal = bandGeometry.getAttribute('normal')
      const uv = bandGeometry.getAttribute('uv')
      const columns = BAND_COLUMNS.length
      const restLength = sim.rest * JOINTS
      const repeats = restLength / (config.strapWidth * tileRatio)
      const width = config.strapWidth / Math.pow(Math.max(1, length / Math.max(restLength, 0.001)), 0.35)
      const { tangent, toCamera, across, facing } = work
      for (let i = 0; i < SAMPLES; i++) {
        tangent.subVectors(points[Math.min(SAMPLES - 1, i + 1)], points[Math.max(0, i - 1)])
        if (tangent.lengthSq() < 1e-12) tangent.set(0, -1, 0)
        tangent.normalize()
        toCamera.subVectors(camera.position, points[i]).normalize()
        const side = sides[i].crossVectors(toCamera, tangent)
        if (side.lengthSq() < 1e-10) side.copy(i > 0 ? sides[i - 1] : work.fallback)
        side.normalize()
        if (i > 0 && side.dot(sides[i - 1]) < 0) side.negate()
        const angle = -sim.twist * Math.pow(Math.min(1, i / (SAMPLES - 1) / held), 1.3)
        facing.crossVectors(tangent, side)
        across.copy(side).multiplyScalar(Math.cos(angle)).addScaledVector(facing, Math.sin(angle))
        facing.crossVectors(tangent, across)
        const p = points[i]
        const v = (1 - i / (SAMPLES - 1)) * repeats
        for (let c = 0; c < columns; c++) {
          const k = i * columns + c
          const offset = (BAND_COLUMNS[c] - 0.5) * width
          const [bendCos, bendSin] = bends[c]
          position.setXYZ(k, p.x + across.x * offset, p.y + across.y * offset, p.z + across.z * offset)
          normal.setXYZ(
            k,
            facing.x * bendCos + across.x * bendSin,
            facing.y * bendCos + across.y * bendSin,
            facing.z * bendCos + across.z * bendSin,
          )
          uv.setXY(k, BAND_COLUMNS[c], v)
        }
      }
      position.needsUpdate = true
      normal.needsUpdate = true
      uv.needsUpdate = true
    }

    const render = () => {
      cardGroup.position.copy(sim.body.position)
      cardGroup.quaternion.copy(sim.body.quaternion)
      updateBand()
      renderer.render(scene, camera)
    }

    // ---- Render loop ----
    let raf = 0
    let last = performance.now()
    let time = 0
    let visible = true
    let alive = true
    let hovering = false

    const tick = (now: number) => {
      raf = 0
      if (!alive) return
      const dt = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000))
      last = now
      if (activeRef.current) {
        time += dt
        stepSimulation(sim, dt, physics, time)
        const body = sim.body
        if (!Number.isFinite(body.position.x + body.position.y + body.position.z + body.quaternion.w)) {
          sim.grab = null
          placeHanging(sim, layout, false)
        }
      }
      render()
      const resting = !activeRef.current || (sim.calm > 1.2 && !sim.grab && physics.breeze === 0)
      if (visible && !resting) raf = requestAnimationFrame(tick)
    }

    const start = () => {
      if (raf || !visible || !alive) return
      sim.calm = 0
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }

    reframeRef.current = () => {
      frameView()
      if (raf) return
      // Re-render right away when the loop is idle (for example with reduced motion).
      render()
    }

    /** Entrance: the card starts lifted and tilted, then drops onto the strap and swings into place. */
    launchRef.current = () => {
      if (!reducedMotion) {
        const lift = holder.height * 0.22
        sim.body.position.y += lift
        sim.body.previous.copy(sim.body.position)
        sim.body.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), -0.32)
        sim.body.previousQuaternion.copy(sim.body.quaternion)
        sim.body.angular.set(0, 1.4, 0)
        for (let i = 1; i <= JOINTS; i++) {
          sim.nodes[i].y += (lift * i) / JOINTS
          sim.previous[i].copy(sim.nodes[i])
        }
        // Draw the lifted pose now: if the card is off-screen, the swing starts when it scrolls into view.
        render()
      }
      start()
    }

    // ---- Pointer dragging (React Bits, without tap-to-flip) ----
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    const pickTargets = [slab, frontCover, backCover]

    const toPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      )
      raycaster.setFromCamera(pointer, camera)
    }

    const pickCard = () => {
      cardGroup.updateMatrixWorld()
      return raycaster.intersectObjects(pickTargets, false)[0] ?? null
    }

    const setCursor = (value: string) => {
      if (canvas.style.cursor !== value) canvas.style.cursor = value
    }

    const onPointerDown = (event: PointerEvent) => {
      if (!activeRef.current || event.button > 0) return
      toPointer(event)
      const hit = pickCard()
      if (!hit) return
      sim.grab = {
        local: hit.point.clone().sub(sim.body.position).applyQuaternion(sim.body.quaternion.clone().invert()),
        rotation: sim.body.quaternion.clone(),
        reach: hit.distance,
        from: hit.point.clone(),
        target: hit.point.clone(),
      }
      canvas.setPointerCapture(event.pointerId)
      setCursor('grabbing')
      if (event.pointerType === 'mouse') event.preventDefault()
      start()
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!activeRef.current) return
      toPointer(event)
      if (sim.grab) {
        raycaster.ray.at(sim.grab.reach, sim.grab.target)
        start()
        return
      }
      if (event.pointerType === 'touch') return
      hovering = !!pickCard()
      setCursor(hovering ? 'grab' : '')
    }

    const onPointerUp = (event: PointerEvent) => {
      if (!sim.grab) return
      sim.grab = null
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId)
      setCursor(hovering && event.pointerType !== 'touch' ? 'grab' : '')
      start()
    }

    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointercancel', onPointerUp)
    canvas.addEventListener('lostpointercapture', onPointerUp)

    const resize = () => {
      view.width = Math.max(1, container.clientWidth)
      view.height = Math.max(1, container.clientHeight)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(view.width, view.height, false)
      frameView()
      render()
    }

    // Pause rendering while the section is off-screen or the tab is hidden.
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
    })
    intersectionObserver.observe(container)
    const onVisibility = () => {
      if (!document.hidden) start()
    }
    document.addEventListener('visibilitychange', onVisibility)

    resize()
    if (activeRef.current) start()

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      reframeRef.current = null
      launchRef.current = null
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerUp)
      canvas.removeEventListener('lostpointercapture', onPointerUp)
      ;[planeGeometry, slabGeometry, coverGeometry, bandGeometry].forEach((geometry) => geometry.dispose())
      ;[frontMaterial, backMaterial, hiddenCaps, glassEdge, glassCover, bandMaterial].forEach((material) =>
        material.dispose(),
      )
      ;[frontTexture, backTexture, strapTexture, weave].forEach((texture) => texture.dispose())
      environment.dispose()
      renderer.dispose()
      canvas.remove()
    }
  }, [artwork, config])

  return <div ref={containerRef} className={[styles.lanyard, className].filter(Boolean).join(' ')} />
}
