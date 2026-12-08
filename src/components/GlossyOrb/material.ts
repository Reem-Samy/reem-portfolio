import * as THREE from 'three'

export interface OrbMaterialSettings {
  color: THREE.ColorRepresentation
  metalness: number
  roughness: number
  transmission: number
  ior: number
  thickness: number
  specularIntensity: number
  envMapIntensity: number
  iridescence: number
  iridescenceIOR: number
  iridescenceThicknessMinimum: number
  iridescenceThicknessMaximum: number
  shellDimming: number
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
  iridescenceThicknessMinimum: 120,
  iridescenceThicknessMaximum: 200,
  shellDimming: 0.04,
  farWallReflection: 0.3,
}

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
  material.blending = THREE.CustomBlending
  material.blendEquation = THREE.AddEquation
  material.blendSrc = THREE.OneFactor
  material.blendDst = THREE.OneMinusSrcAlphaFactor
  material.blendSrcAlpha = THREE.OneFactor
  material.blendDstAlpha = THREE.OneMinusSrcAlphaFactor
  return material
}

export interface StudioGlow {
  color: THREE.ColorRepresentation
  intensity: number
  direction: [number, number, number]
  falloff: number
}

export interface StudioLight {
  color: THREE.ColorRepresentation
  intensity: number
  position: [number, number, number]
  size: [number, number]
  shape?: 'rect' | 'disc'
  roll?: number
}

export interface OrbStudio {
  background: THREE.ColorRepresentation
  glows: StudioGlow[]
  lights: StudioLight[]
}

export const ORB_STUDIO: OrbStudio = {
  background: '#050608',
  glows: [
    { color: '#ff641c', intensity: 0.85, direction: [-0.4, 0.35, -1], falloff: 4 },
    { color: '#aeb3c2', intensity: 0.7, direction: [1, -0.3, -0.25], falloff: 4 },
    { color: '#ff8a4a', intensity: 0.7, direction: [0.4, 0.3, 1], falloff: 4 },
    { color: '#6f7a90', intensity: 0.7, direction: [-1, -0.3, 0.25], falloff: 4 },
  ],
  lights: [
    { color: '#f4f6fb', intensity: 22, position: [-3.6, 3.6, 5.5], size: [2.6, 1.7], roll: 0.15 },
    { color: '#f4f6fb', intensity: 18, position: [-1.6, 4.4, 5.5], size: [0.7, 1.7], roll: 0.15 },
    { color: '#ff9a5c', intensity: 16, position: [4.2, -3.2, 5], size: [2.2, 1.2], roll: -0.2 },
    { color: '#c3cad8', intensity: 14, position: [-5.5, -1, 4], size: [0.4, 4.5] },
    { color: '#ff7a33', intensity: 20, position: [4.6, 3, 4.5], size: [0.6, 0.6], shape: 'disc' },
  ],
}

const SKY_VERTEX = `
  varying vec3 vDirection;
  void main() {
    vDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const SKY_FRAGMENT = `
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

export const buildOrbEnvironment = (renderer: THREE.WebGLRenderer, studio: OrbStudio = ORB_STUDIO) => {
  const scene = new THREE.Scene()
  const disposables: { dispose: () => void }[] = []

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
  const target = pmrem.fromScene(scene, 0.004)
  pmrem.dispose()
  disposables.forEach((item) => item.dispose())
  return target
}
