import * as THREE from 'three'
import { FADE_FROM, FADE_TO, RADIUS, SCREEN_ANGLE, SCREEN_ARC, STEP } from './orbitConstants'

/**
 * Selected work's ring of screens (reference: miscstudio.nl, "Selected
 * work"). The projects are curved screens set round a ring that stands on
 * the heading, like labels round a bottle, seen from in front: turning the
 * ring brings one screen after another across the front, over the type,
 * while its neighbours turn away round the sides.
 *
 * - The ring leans (its right side lower, its top tipped back), so the
 *   screens come in low on the right and leave high on the left.
 * - At rest the screens stand upright on it; while it turns they tip over
 *   (one way going forward, the other way going back) and straighten when
 *   it stops (`lean`, worked out by the caller from the ring's speed).
 * - Round the sides a screen breaks up into the site's 2px orange dots on
 *   a 4px grid (as the My workflow icons are drawn), cell by cell, and is
 *   gone before it reaches the back, so the back never covers the heading.
 *   A screen whose image is still loading shows as dots in the same way.
 * - The screen under the pointer comes forward a little.
 *
 * World units are arbitrary; the camera is fixed and the caller only turns
 * the ring (`render`) and asks which screen is under a point (`pick`).
 */

/** Camera distance from the ring's axis. */
const CAMERA_DISTANCE = 19
/** Screen proportions: the image's own, within limits. */
const ASPECT_DEFAULT = 1.6
const ASPECT_MIN = 1.45
const ASPECT_MAX = 1.9
const SEGMENTS = 64
/** The ring's lean (towards the right) and backward tip (radians). */
const TILT = 0.2
const TIP_BACK = 0.1
/** Going back, the screens tip this many times further (they tip with the ring's lean, not against it). */
const BACK_TIP_FACTOR = 2
/**
 * Field of view: 32° on landscape screens (the front screen about 45% of
 * the width); on narrower ones it widens just enough for the front screen
 * to fill about 80% of the width.
 */
const FOV_MIN = 32
const FRONT_SHARE = 0.8
/** Dot grid cell (CSS px) and how far the hovered screen comes forward. */
const DOT_CELL = 4
const HOVER_SCALE = 0.035

const VERTEX = /* glsl */ `
uniform float uAlong;
uniform float uAngle;
varying vec2 vUv;
varying float vAround;
void main() {
  vUv = uv;
  // How far round the ring this point is from the front.
  vAround = abs(uAlong + (uv.x - 0.5) * uAngle);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

const FRAGMENT = /* glsl */ `
precision highp float;
uniform sampler2D uMap;
uniform float uHasMap;
uniform vec2 uCover;
uniform float uAspect;
uniform float uCorner;
uniform float uReady;
uniform vec2 uFade;
uniform float uCell;
uniform vec3 uDot;
varying vec2 vUv;
varying float vAround;

float roundedBox(vec2 p, vec2 size, float r) {
  vec2 q = abs(p) - size + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float noise(vec2 cell) { return fract(sin(dot(cell, vec2(41.31, 289.17))) * 15731.743); }

void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  float edge = roundedBox(p, vec2(uAspect, 1.0) * 0.5, uCorner);
  float aa = fwidth(edge);
  float shape = 1.0 - smoothstep(-aa, aa, edge);

  // How much of the screen is formed here: all of it at the front, none past the fade.
  float formed = (1.0 - smoothstep(uFade.x, uFade.y, vAround)) * uReady;
  // Every grid cell forms at its own moment: first a 2px dot, growing to the
  // full cell, then the image.
  vec2 cell = floor(gl_FragCoord.xy / uCell);
  vec2 inCell = fract(gl_FragCoord.xy / uCell) - 0.5;
  float grow = formed * 1.6 - noise(cell) * 0.6;
  float size = grow >= 1.0 ? 1.0 : (grow > 0.0 ? mix(0.5, 1.0, grow) : 0.0);
  float inDot = size > 0.0 ? step(max(abs(inCell.x), abs(inCell.y)), size * 0.5) : 0.0;

  vec3 image = texture2D(uMap, (vUv - 0.5) * uCover + 0.5).rgb;
  vec3 colour = grow >= 1.0 && uHasMap > 0.5 ? image : uDot;
  gl_FragColor = vec4(colour, shape * inDot);
  #include <colorspace_fragment>

  // Turning away, a screen dims a little; a soft band of glare crosses it
  // and a faint dark rim keeps its edge on the dark page.
  float turned = smoothstep(0.25, 1.3, vAround);
  float glare = smoothstep(0.5, 0.0, abs(vUv.x - vUv.y * 0.4 - 0.42)) * 0.06;
  float rim = 1.0 - smoothstep(0.0, 0.01, -edge);
  if (grow >= 1.0) gl_FragColor.rgb = gl_FragColor.rgb * (1.0 - turned * 0.35) * (1.0 - rim * 0.35) + glare;
  if (gl_FragColor.a < 0.002) discard;
}`

export interface OrbitScene {
  resize: (width: number, height: number) => void
  /**
   * Draws the ring turned to `rotation` (radians; screen i is at the front
   * at i × STEP), with the screens tipped by `lean` (−1 … 1) and `hovered`
   * (index, or −1) brought forward. `frames` is the time since the last
   * draw in 60fps frames. Returns true once nothing is still easing.
   */
  render: (rotation: number, lean: number, hovered: number, frames: number) => boolean
  /** Index of the screen under a point (CSS px in the canvas), or −1. */
  pick: (x: number, y: number) => number
  dispose: () => void
}

/** A strip of the ring's surface: curved left to right, straight up and down, its origin at the middle of its front. */
function screenGeometry(aspect: number) {
  const height = SCREEN_ARC / aspect
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  for (let i = 0; i <= SEGMENTS; i++) {
    const u = i / SEGMENTS
    const angle = (u - 0.5) * SCREEN_ANGLE
    const x = RADIUS * Math.sin(angle)
    const z = RADIUS * Math.cos(angle) - RADIUS
    positions.push(x, -height / 2, z, x, height / 2, z)
    uvs.push(u, 0, u, 1)
  }
  for (let i = 0; i < SEGMENTS; i++) {
    const a = i * 2
    indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  return geometry
}

const ease = (rate: number, frames: number) => 1 - (1 - rate) ** frames

export function createOrbitScene(canvas: HTMLCanvasElement, images: string[], dotColour: string): OrbitScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV_MIN, 1, 0.1, 100)
  camera.position.set(0, 0, CAMERA_DISTANCE)

  // The ring's frame: right side lower, top tipped back.
  const ring = new THREE.Quaternion().setFromEuler(new THREE.Euler(TIP_BACK, 0, -TILT, 'ZXY'))
  const tipForward = new THREE.Quaternion().setFromEuler(new THREE.Euler(TIP_BACK, 0, TILT, 'ZXY'))
  const tipBack = new THREE.Quaternion().setFromEuler(new THREE.Euler(TIP_BACK, 0, -TILT * BACK_TIP_FACTOR, 'ZXY'))
  const upAxis = new THREE.Vector3(0, 1, 0)
  const facing = new THREE.Quaternion()
  const tipped = new THREE.Quaternion()

  const loader = new THREE.TextureLoader()
  const anisotropy = renderer.capabilities.getMaxAnisotropy()
  const textures: THREE.Texture[] = []
  const dot = new THREE.Color(dotColour)
  let disposed = false

  const screens = images.map((url, index) => {
    /** Share of the image shown across and up the screen (cover fit). */
    const cover = new THREE.Vector2(1, 1)
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: null },
        uHasMap: { value: 0 },
        uCover: { value: cover },
        uAspect: { value: ASPECT_DEFAULT },
        uCorner: { value: 0.03 },
        uReady: { value: 0 },
        uFade: { value: new THREE.Vector2(FADE_FROM, FADE_TO) },
        uAlong: { value: 0 },
        uAngle: { value: SCREEN_ANGLE },
        uCell: { value: DOT_CELL * renderer.getPixelRatio() },
        uDot: { value: dot },
      },
    })
    const mesh = new THREE.Mesh(screenGeometry(ASPECT_DEFAULT), material)
    mesh.userData = { index, hover: 0, ready: 0, loaded: false }
    scene.add(mesh)

    loader.load(url, (texture) => {
      if (disposed) {
        texture.dispose()
        return
      }
      texture.colorSpace = THREE.SRGBColorSpace
      texture.anisotropy = anisotropy
      textures.push(texture)
      const image = texture.image as { width: number; height: number }
      const imageAspect = image.width / image.height
      // The screen takes the image's proportions within limits; the rest of the image is cropped (centred).
      const aspect = Math.min(ASPECT_MAX, Math.max(ASPECT_MIN, imageAspect))
      mesh.geometry.dispose()
      mesh.geometry = screenGeometry(aspect)
      material.uniforms.uAspect.value = aspect
      cover.set(imageAspect > aspect ? aspect / imageAspect : 1, imageAspect > aspect ? 1 : imageAspect / aspect)
      material.uniforms.uMap.value = texture
      material.uniforms.uHasMap.value = 1
      mesh.userData.loaded = true
    })
    return mesh
  })

  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  let width = 1
  let height = 1

  function resize(nextWidth: number, nextHeight: number) {
    width = Math.max(1, nextWidth)
    height = Math.max(1, nextHeight)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    const frontWidth = 2 * RADIUS * Math.sin(SCREEN_ANGLE / 2)
    const halfAcross = frontWidth / FRONT_SHARE / 2 / (CAMERA_DISTANCE - RADIUS)
    camera.fov = Math.max(FOV_MIN, THREE.MathUtils.radToDeg(2 * Math.atan(halfAcross / camera.aspect)))
    camera.updateProjectionMatrix()
    const cell = DOT_CELL * renderer.getPixelRatio()
    for (const mesh of screens) mesh.material.uniforms.uCell.value = cell
  }

  function render(rotation: number, lean: number, hovered: number, frames: number) {
    let settled = true
    for (const mesh of screens) {
      const { index } = mesh.userData as { index: number }
      const along = index * STEP - rotation
      // Its place on the leaning ring, facing out from it; then tipped while the ring turns.
      mesh.position.set(RADIUS * Math.sin(along), 0, RADIUS * Math.cos(along)).applyQuaternion(ring)
      facing.setFromAxisAngle(upAxis, along)
      tipped.copy(lean < 0 ? tipBack : tipForward).multiply(facing)
      mesh.quaternion.copy(facing).slerp(tipped, Math.abs(lean))
      // Nearer screens draw last, so the front one covers its neighbours.
      mesh.renderOrder = Math.round(Math.cos(along) * 100)

      const data = mesh.userData as { hover: number; ready: number; loaded: boolean }
      const hoverGoal = index === hovered ? 1 : 0
      data.hover += (hoverGoal - data.hover) * ease(0.15, frames)
      if (Math.abs(hoverGoal - data.hover) > 0.003) settled = false
      mesh.scale.setScalar(1 + data.hover * HOVER_SCALE)
      if (data.loaded) {
        data.ready += (1 - data.ready) * ease(0.06, frames)
        if (data.ready > 0.997) data.ready = 1
      }
      if (data.ready < 1) settled = false

      const uniforms = mesh.material.uniforms
      uniforms.uAlong.value = along
      uniforms.uReady.value = data.ready
    }
    renderer.render(scene, camera)
    return settled
  }

  function pick(x: number, y: number) {
    pointer.set((x / width) * 2 - 1, -(y / height) * 2 + 1)
    raycaster.setFromCamera(pointer, camera)
    for (const hit of raycaster.intersectObjects(screens, false)) {
      // Only where the screen is formed: measured round the ring as the shader does,
      // so a faded screen round the side never takes the front one's clicks.
      const mesh = hit.object as (typeof screens)[number]
      const along = mesh.material.uniforms.uAlong.value as number
      const around = Math.abs(along + ((hit.uv?.x ?? 0.5) - 0.5) * SCREEN_ANGLE)
      if (around < FADE_FROM) return (mesh.userData as { index: number }).index
    }
    return -1
  }

  return {
    resize,
    render,
    pick,
    dispose: () => {
      disposed = true
      for (const mesh of screens) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
      for (const texture of textures) texture.dispose()
      renderer.dispose()
    },
  }
}
