import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/**
 * The Services hero's glass slats (reference: laboiteaslides.fr, "La
 * méthode LABAS"): a row of thin glass blades standing across the lower
 * part of the screen, the heading's last line seen through them, bent and
 * softened by the glass.
 *
 * Built with Three.js so the glass really refracts: every blade is a box
 * with a transmissive physical material, lit by a neutral studio
 * environment (bright edges, dark faces). Behind the blades a flat plane
 * carries a canvas texture that repeats the page background and the part
 * of the heading lying behind the glass (the HTML heading itself is cut off
 * at the blades' top edge). One world unit is one CSS pixel on the blades'
 * plane, so page measurements map straight into the scene.
 *
 * The scene draws only when asked (`render`): the hero calls it on frames
 * where the entrance or the scroll changed something.
 */

/** Blade spacing (px) and the share of it a blade fills. */
const BLADE_SPACING = 24
const BLADE_FILL = 0.94
/**
 * Blade depth, as a multiple of its width: thin plates seen edge-on, so
 * turning them shows their broad faces (as in the reference).
 */
const BLADE_DEPTH = 3.2
/** Top edge of the blades, as a share of the screen height. */
export const BAND_TOP = 0.68
/** Camera field of view (degrees) and the background plane's distance behind the blades. */
const FOV = 30
const BACKDROP_DEPTH = 260

export interface HeadingLine {
  text: string
  /** CSS font shorthand and colour, as computed on the HTML line. */
  font: string
  colour: string
  letterSpacing: string
  /** The line's box and its mask's box, in stage pixels. */
  box: DOMRect
  clip: DOMRect
}

export interface GlassState {
  /** Entrance, 0 (blades below the screen, turned) → 1 (in place). */
  enter: number
  /** Scroll-out, 0 (in place) → 1 (turned and sunk out of view). */
  out: number
}

export interface GlassScene {
  resize: (width: number, height: number) => void
  /** Repaints the heading behind the glass; `band` is the screen y where the glass starts. */
  setHeading: (lines: HeadingLine[], band: number) => void
  render: (state: GlassState) => void
  /** Screen y (px) of the blades' top edge for a given state. */
  bandTop: (state: GlassState) => number
  dispose: () => void
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t))

export function createGlassScene(canvas: HTMLCanvasElement, colours: { background: string; glow: string }): GlassScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  // The glass blurs what it shows, so the pass it refracts can be drawn at half size.
  renderer.transmissionResolutionScale = 0.5
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NoToneMapping

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = environment

  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 20000)

  // Backdrop: the page background plus the heading behind the glass, drawn on a 2D canvas.
  const paint = document.createElement('canvas')
  const paintContext = paint.getContext('2d')
  const backdropTexture = new THREE.CanvasTexture(paint)
  backdropTexture.colorSpace = THREE.SRGBColorSpace
  backdropTexture.minFilter = THREE.LinearFilter
  backdropTexture.generateMipmaps = false
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: backdropTexture, toneMapped: false }),
  )
  backdrop.position.z = -BACKDROP_DEPTH
  scene.add(backdrop)

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.1,
    transmission: 1,
    ior: 1.5,
    thickness: 30,
    // Smoky glass: light passing through darkens a little, so faces stay dark and edges catch the light.
    attenuationColor: new THREE.Color(0x0e1015),
    attenuationDistance: 140,
    specularIntensity: 1,
    envMapIntensity: 1.1,
  })
  const blades = new THREE.Group()
  scene.add(blades)
  let bladeGeometry: THREE.BoxGeometry | null = null
  /** Per blade: a fixed small turn, so the row catches the light unevenly (as glass does). */
  let jitter: number[] = []

  let width = 1
  let height = 1
  let lines: HeadingLine[] = []
  let band = 0

  function paintBackdrop() {
    if (!paintContext) return
    // Seen only through the glass (blurred), so half resolution is plenty.
    const ratio = 0.5
    paint.width = Math.max(1, Math.round(width * ratio))
    paint.height = Math.max(1, Math.round(height * ratio))
    const c = paintContext
    c.setTransform(ratio, 0, 0, ratio, 0, 0)
    c.fillStyle = colours.background
    c.fillRect(0, 0, width, height)
    // The same soft light as the stage's CSS background (see ServicesHero.module.css).
    const glow = c.createRadialGradient(width * 0.5, height * 0.92, 0, width * 0.5, height * 0.92, Math.max(width, height) * 0.6)
    glow.addColorStop(0, colours.glow)
    glow.addColorStop(1, 'rgb(0 0 0 / 0%)')
    c.fillStyle = glow
    c.fillRect(0, 0, width, height)

    // The heading, only where it lies behind the glass: nudged down and softened, as thick glass shows it.
    for (const line of lines) {
      const fontSize = parseFloat(line.font.match(/(\d+(?:\.\d+)?)px/)?.[1] ?? '100')
      const top = Math.max(line.clip.top, band)
      const bottom = line.clip.bottom + fontSize * 0.15
      if (bottom <= top) continue
      c.save()
      c.beginPath()
      c.rect(line.clip.left, top, line.clip.width, bottom - top)
      c.clip()
      c.font = line.font
      if ('letterSpacing' in c) (c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = line.letterSpacing
      c.fillStyle = line.colour
      c.textAlign = 'center'
      c.textBaseline = 'alphabetic'
      c.filter = 'blur(1px)'
      const metrics = c.measureText(line.text)
      const capHeight = metrics.actualBoundingBoxAscent
      const baseline = line.box.top + (line.box.height + capHeight) / 2 + fontSize * 0.1
      c.fillText(line.text, line.box.left + line.box.width / 2, baseline)
      c.restore()
    }
    backdropTexture.needsUpdate = true
  }

  function resize(nextWidth: number, nextHeight: number) {
    width = Math.max(1, nextWidth)
    height = Math.max(1, nextHeight)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    const distance = height / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    camera.position.set(0, 0, distance)
    camera.near = 1
    camera.far = distance * 4
    camera.updateProjectionMatrix()

    // The backdrop sits behind the blades, scaled so it exactly fills the screen.
    const scale = (distance + BACKDROP_DEPTH) / distance
    backdrop.scale.set(width * scale, height * scale, 1)

    // Blades: one every BLADE_SPACING px, tall enough to reach past the bottom even when sunk.
    blades.clear()
    bladeGeometry?.dispose()
    const count = Math.max(8, Math.round(width / BLADE_SPACING))
    const spacing = width / count
    const bladeWidth = spacing * BLADE_FILL
    bladeGeometry = new THREE.BoxGeometry(bladeWidth, height * 1.2, bladeWidth * BLADE_DEPTH)
    bladeGeometry.translate(0, -height * 0.6, 0)
    // Refraction strength: as through a pane about one blade thick.
    glass.thickness = bladeWidth * 1.3
    jitter = []
    for (let i = 0; i < count; i++) {
      const blade = new THREE.Mesh(bladeGeometry, glass)
      blade.position.x = -width / 2 + spacing * (i + 0.5)
      blades.add(blade)
      // Mostly square-on, a few turned further near the middle (seeded, so a resize keeps the look).
      const seed = Math.sin(i * 12.9898) * 43758.5453
      const random = seed - Math.floor(seed)
      const centre = 1 - Math.abs(i / (count - 1) - 0.5) * 2
      jitter.push((random - 0.5) * (0.12 + centre * 0.5))
    }
    band = height * BAND_TOP
    paintBackdrop()
  }

  /**
   * Screen y where the glass starts, for cutting off the HTML heading: the
   * blades' resting top edge plus the sink they share on the way out (the
   * entrance keeps the line in place, so the heading never shows through
   * the gaps while the blades rise).
   */
  function bandTop({ out }: GlassState) {
    const sink = clamp01(out)
    return height * BAND_TOP + sink * sink * height * 0.55
  }

  function render(state: GlassState) {
    const count = blades.children.length
    const half = (count - 1) / 2
    for (let i = 0; i < count; i++) {
      const blade = blades.children[i]
      const fromCentre = (i - half) / Math.max(half, 1)
      const side = Math.sign(fromCentre) || 1
      // Entrance: blades rise from below, the middle ones first, turning square as they land.
      const delay = Math.abs(fromCentre) * 0.35
      const enter = easeOutExpo(clamp01((state.enter - delay) / (1 - 0.35)))
      // Scroll-out: blades turn outwards (more towards the sides) and sink.
      const out = clamp01(state.out)
      const turnOut = out * (0.8 + Math.abs(fromCentre) * 0.7) * side
      const turnIn = (1 - enter) * 0.9 * side
      blade.rotation.y = jitter[i] * (1 - out) + turnOut + turnIn
      const top = height * BAND_TOP + (1 - enter) * height * 0.5 + out * out * height * 0.55
      blade.position.y = height / 2 - top
    }
    renderer.render(scene, camera)
  }

  return {
    resize,
    setHeading: (next, nextBand) => {
      lines = next
      band = nextBand
      paintBackdrop()
    },
    render,
    bandTop,
    dispose: () => {
      bladeGeometry?.dispose()
      glass.dispose()
      backdrop.geometry.dispose()
      backdrop.material.dispose()
      backdropTexture.dispose()
      environment.dispose()
      pmrem.dispose()
      renderer.dispose()
    },
  }
}
