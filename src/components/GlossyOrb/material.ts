import * as THREE from 'three'

/**
 * Glass-bubble look: a clear, thin glass shell that is almost invisible
 * face-on and becomes reflective towards its edges, as real glass does
 * (Fresnel).
 *
 * The shell itself is colourless: every colour comes from what it reflects.
 * A studio of neutral white softboxes with brand-orange and cool slate glows
 * gives crisp window-like highlights and coloured rims, and a thin-film
 * iridescence layer adds the soap-bubble shimmer. Its film thickness is
 * limited to the thin range where interference stays in warm amber and
 * bronze tones, so the shimmer stays in the portfolio's palette. All values are plain data so they can be tuned
 * (or exported with the GLB) without touching the renderer code.
 */

export interface OrbMaterialSettings {
  color: THREE.ColorRepresentation
  metalness: number
  roughness: number
  /** Share of light passing through the surface (0 opaque … 1 clear glass). */
  transmission: number
  /** Index of refraction (1.33 ≈ water / soap film). */
  ior: number
  /** Shell thickness used for refraction, in model units (the orb's radius is 1). */
  thickness: number
  specularIntensity: number
  envMapIntensity: number
  /** Strength of the thin-film shimmer (0…1). */
  iridescence: number
  iridescenceIOR: number
  /** Film thickness range in nanometres: it decides which colours the shimmer passes through. */
  iridescenceThicknessMinimum: number
  iridescenceThicknessMaximum: number
  /** On-screen shell only: how much the shell dims what is behind it (0 = not at all). */
  shellDimming: number
  /** On-screen shell only: strength of the far wall's reflections seen through the front (0…1). */
  farWallReflection: number
}

export const ORB_MATERIAL: OrbMaterialSettings = {
  color: '#ffffff',
  metalness: 0,
  roughness: 0.03,
  transmission: 1,
  ior: 1.33,
  thickness: 0.04,
  specularIntensity: 1,
  envMapIntensity: 1,
  iridescence: 0.35,
  iridescenceIOR: 1.3,
  // ≈ 120–200 nm of soap film reflects first-order amber, bronze and orange (no violet band yet).
  iridescenceThicknessMinimum: 120,
  iridescenceThicknessMaximum: 200,
  shellDimming: 0.04,
  farWallReflection: 0.3,
}

/**
 * Standard glTF glass (full transmission, IOR 1.33, very thin): used for the
 * GLB export, so other 3D apps and viewers render it as clear glass.
 */
export const createOrbMaterial = (settings: OrbMaterialSettings = ORB_MATERIAL) =>
  new THREE.MeshPhysicalMaterial({
    name: 'GlassOrb',
    color: settings.color,
    metalness: settings.metalness,
    roughness: settings.roughness,
    transmission: settings.transmission,
    ior: settings.ior,
    thickness: settings.thickness,
    specularIntensity: settings.specularIntensity,
    envMapIntensity: settings.envMapIntensity,
    iridescence: settings.iridescence,
    iridescenceIOR: settings.iridescenceIOR,
    iridescenceThicknessMinimum: settings.iridescenceThicknessMinimum,
    iridescenceThicknessMaximum: settings.iridescenceThicknessMaximum,
    side: THREE.DoubleSide,
  })

/**
 * The same glass for the transparent on-screen canvas.
 *
 * Three's transmission can't see the page behind a transparent canvas (it
 * fills the glass with a milky white), and a thin shell barely bends light
 * anyway, so the shell is drawn the way a soap film actually looks: the page
 * passes straight through, and only the light the glass reflects is added on
 * top. Physically based Fresnel and iridescence still decide that light:
 * faint face-on (≈ 2 % at IOR 1.33), strong at the edges. The base colour is
 * black so the surface adds no milky diffuse light of its own.
 *
 * Returns one material per wall: the far wall (drawn first) reflects more
 * faintly through the front, as in a real bubble, which keeps the centre
 * clear.
 */
export const createOrbShellMaterials = (settings: OrbMaterialSettings = ORB_MATERIAL) => {
  const front = createShellWall(settings, THREE.FrontSide, settings.envMapIntensity)
  const back = createShellWall(
    settings,
    THREE.BackSide,
    settings.envMapIntensity * settings.farWallReflection,
  )
  return { front, back }
}

const createShellWall = (settings: OrbMaterialSettings, side: THREE.Side, envMapIntensity: number) => {
  const material = createOrbMaterial(settings)
  material.side = side
  material.envMapIntensity = envMapIntensity
  material.color.set(0x000000)
  material.transmission = 0
  material.transparent = true
  material.depthWrite = false
  material.opacity = settings.shellDimming
  // Premultiplied "add the reflection, dim the background by opacity" blending.
  material.blending = THREE.CustomBlending
  material.blendEquation = THREE.AddEquation
  material.blendSrc = THREE.OneFactor
  material.blendDst = THREE.OneMinusSrcAlphaFactor
  material.blendSrcAlpha = THREE.OneFactor
  material.blendDstAlpha = THREE.OneMinusSrcAlphaFactor
  return material
}

/**
 * A broad glow in the studio sky: light arriving from `direction` that fades
 * smoothly away from it (higher `falloff` = tighter glow). On the bubble the
 * glows mostly appear near the edges, where glass reflects strongly: they
 * colour the rims.
 */
export interface StudioGlow {
  color: THREE.ColorRepresentation
  intensity: number
  /** Where the light comes from (the camera looks down -z from +z). */
  direction: [number, number, number]
  falloff: number
}

/** A crisp studio light: a rectangular softbox or a round lamp, placed at `position`, facing the orb. */
export interface StudioLight {
  color: THREE.ColorRepresentation
  intensity: number
  position: [number, number, number]
  /** Width and height (a disc uses the width as its diameter). */
  size: [number, number]
  shape?: 'rect' | 'disc'
  /** Roll around the light's facing axis, in radians. */
  roll?: number
}

export interface OrbStudio {
  /** Colour of the unlit studio. */
  background: THREE.ColorRepresentation
  glows: StudioGlow[]
  lights: StudioLight[]
}

/**
 * Orange + slate studio (the site palette). Very bright softboxes produce the
 * sharp window reflections that stay visible even where the glass is almost
 * fully transparent; the glows tint the reflective rims brand orange on one
 * side and cool slate white on the other.
 */
export const ORB_STUDIO: OrbStudio = {
  background: '#050608',
  glows: [
    // A ring of alternating orange and slate light around the orb. A sphere's edge reflects what is behind
    // it, so whichever way the orb turns there is light behind its rim: the rim stays lit as a fine edge,
    // drifting between orange and cool white. Kept soft so the centre stays clear.
    { color: '#ff641c', intensity: 0.85, direction: [-0.4, 0.35, -1], falloff: 4 },
    { color: '#aeb3c2', intensity: 0.7, direction: [1, -0.3, -0.25], falloff: 4 },
    { color: '#ff8a4a', intensity: 0.7, direction: [0.4, 0.3, 1], falloff: 4 },
    { color: '#6f7a90', intensity: 0.7, direction: [-1, -0.3, 0.25], falloff: 4 },
  ],
  lights: [
    // Main window softbox above-left (neutral white) and its small companion.
    { color: '#f4f6fb', intensity: 22, position: [-3.6, 3.6, 5.5], size: [2.6, 1.7], roll: 0.15 },
    { color: '#f4f6fb', intensity: 18, position: [-1.6, 4.4, 5.5], size: [0.7, 1.7], roll: 0.15 },
    // Warm orange softbox low on the right.
    { color: '#ff9a5c', intensity: 16, position: [4.2, -3.2, 5], size: [2.2, 1.2], roll: -0.2 },
    // Thin cool strip on the left and a small orange lamp on the right: accent glints.
    { color: '#c3cad8', intensity: 14, position: [-5.5, -1, 4], size: [0.4, 4.5] },
    { color: '#ff7a33', intensity: 20, position: [4.6, 3, 4.5], size: [0.6, 0.6], shape: 'disc' },
  ],
}

const SKY_VERTEX = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const SKY_FRAGMENT = /* glsl */ `
  uniform vec3 background;
  uniform vec3 colors[GLOW_COUNT];
  uniform vec3 directions[GLOW_COUNT];
  uniform float falloffs[GLOW_COUNT];
  varying vec3 vDirection;
  void main() {
    vec3 direction = normalize(vDirection);
    vec3 color = background;
    for (int i = 0; i < GLOW_COUNT; i++) {
      color += colors[i] * pow(max(dot(direction, directions[i]), 0.0), falloffs[i]);
    }
    gl_FragColor = vec4(color, 1.0);
  }
`

/**
 * Renders the studio into a prefiltered (PMREM) environment map for
 * physically based reflections. The caller owns and disposes the target.
 */
export const buildOrbEnvironment = (renderer: THREE.WebGLRenderer, studio: OrbStudio = ORB_STUDIO) => {
  const scene = new THREE.Scene()
  const disposables: { dispose: () => void }[] = []

  // Gradient sky (colours in linear space, as the PMREM render target expects).
  const skyGeometry = new THREE.SphereGeometry(20, 64, 32)
  const skyMaterial = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    defines: { GLOW_COUNT: studio.glows.length },
    uniforms: {
      background: { value: new THREE.Color(studio.background) },
      colors: {
        value: studio.glows.map((glow) => new THREE.Color(glow.color).multiplyScalar(glow.intensity)),
      },
      directions: { value: studio.glows.map((glow) => new THREE.Vector3(...glow.direction).normalize()) },
      falloffs: { value: studio.glows.map((glow) => glow.falloff) },
    },
    vertexShader: SKY_VERTEX,
    fragmentShader: SKY_FRAGMENT,
  })
  scene.add(new THREE.Mesh(skyGeometry, skyMaterial))
  disposables.push(skyGeometry, skyMaterial)

  // Crisp lights.
  const shapes = { rect: new THREE.PlaneGeometry(1, 1), disc: new THREE.CircleGeometry(0.5, 48) }
  disposables.push(shapes.rect, shapes.disc)
  for (const light of studio.lights) {
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(light.color).multiplyScalar(light.intensity),
      side: THREE.DoubleSide,
    })
    disposables.push(material)
    const mesh = new THREE.Mesh(shapes[light.shape ?? 'rect'], material)
    mesh.position.set(...light.position)
    mesh.scale.set(light.size[0], light.shape === 'disc' ? light.size[0] : light.size[1], 1)
    mesh.lookAt(0, 0, 0)
    mesh.rotateZ(light.roll ?? 0)
    scene.add(mesh)
  }

  const pmrem = new THREE.PMREMGenerator(renderer)
  // Barely blurred, so the light shapes reflect sharply.
  const target = pmrem.fromScene(scene, 0.004)
  pmrem.dispose()
  disposables.forEach((item) => item.dispose())
  return target
}
