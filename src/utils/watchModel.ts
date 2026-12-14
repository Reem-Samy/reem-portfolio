import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { roundedRect, strapGeometry } from './shapes'

export const WATCH_CASE_WIDTH = 1
export const WATCH_CASE_HEIGHT = 1.17
export const WATCH_SCREEN_Z = 0.092

export type WatchBand = 'open' | 'resting'

export interface WatchModel {
  group: THREE.Group
  crown: THREE.Object3D
  dispose: () => void
}

function ridgeTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 4
  const context = canvas.getContext('2d')
  if (context) {
    for (let x = 0; x < 128; x += 4) {
      context.fillStyle = '#ffffff'
      context.fillRect(x, 0, 2, 4)
      context.fillStyle = '#000000'
      context.fillRect(x + 2, 0, 2, 4)
    }
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  return texture
}

function bandCurves(band: WatchBand) {
  const top = WATCH_CASE_HEIGHT / 2
  if (band === 'open') {
    const upper = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, top - 0.12, -0.1),
      new THREE.Vector3(0, top + 0.2, -0.16),
      new THREE.Vector3(0, top + 0.5, -0.42),
      new THREE.Vector3(0, top + 0.66, -0.9),
      new THREE.Vector3(0, top + 0.62, -1.4),
    ])
    const lower = new THREE.CatmullRomCurve3(upper.points.map((point) => new THREE.Vector3(point.x, -point.y, point.z)))
    return { upper, lower }
  }
  const upper = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, top - 0.12, -0.1),
    new THREE.Vector3(0, top + 0.18, -0.2),
    new THREE.Vector3(0, top + 0.36, -0.5),
    new THREE.Vector3(0, top + 0.34, -0.85),
    new THREE.Vector3(0, top + 0.12, -1.05),
  ])
  const lower = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -top + 0.12, -0.1),
    new THREE.Vector3(0, -top - 0.12, -0.24),
    new THREE.Vector3(0, -top - 0.2, -0.55),
    new THREE.Vector3(0, -top - 0.12, -0.88),
    new THREE.Vector3(0, -top + 0.08, -1.05),
  ])
  return { upper, lower }
}

export function createWatchModel(band: WatchBand, detail = 24): WatchModel {
  const group = new THREE.Group()
  const geometries: THREE.BufferGeometry[] = []
  const keep = <T extends THREE.BufferGeometry>(geometry: T) => {
    geometries.push(geometry)
    return geometry
  }

  const aluminium = new THREE.MeshPhysicalMaterial({
    color: 0x2b303a,
    metalness: 0.88,
    roughness: 0.38,
    clearcoat: 0.35,
    clearcoatRoughness: 0.3,
  })
  const polished = new THREE.MeshPhysicalMaterial({ color: 0x3a404c, metalness: 0.95, roughness: 0.18, clearcoat: 0.6 })
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x020203,
    metalness: 0,
    roughness: 0.03,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
  })
  const ridges = ridgeTexture()
  ridges.repeat.set(6, 1)
  const crownMaterial = new THREE.MeshPhysicalMaterial({ color: 0x343a45, metalness: 0.92, roughness: 0.3, bumpMap: ridges, bumpScale: 2.2 })
  const bandMaterial = new THREE.MeshPhysicalMaterial({ color: 0x1c2330, roughness: 0.72, metalness: 0, sheen: 0.4, sheenRoughness: 0.6, sheenColor: new THREE.Color(0x4a5568) })
  const holeMaterial = new THREE.MeshBasicMaterial({ color: 0x07090c })
  const sensorMaterial = new THREE.MeshPhysicalMaterial({ color: 0x0c0d10, metalness: 0.2, roughness: 0.15, clearcoat: 1 })
  const materials: THREE.Material[] = [aluminium, polished, glass, crownMaterial, bandMaterial, holeMaterial, sensorMaterial]

  const shell = keep(
    new THREE.ExtrudeGeometry(roundedRect(WATCH_CASE_WIDTH - 0.08, WATCH_CASE_HEIGHT - 0.08, 0.21), {
      depth: 0.2,
      bevelEnabled: true,
      bevelThickness: 0.075,
      bevelSize: 0.04,
      bevelSegments: 8,
      curveSegments: detail,
    }),
  )
  shell.translate(0, 0, -0.2)
  group.add(new THREE.Mesh(shell, aluminium))

  const face = keep(
    new THREE.ExtrudeGeometry(roundedRect(WATCH_CASE_WIDTH - 0.1, WATCH_CASE_HEIGHT - 0.1, 0.2), {
      depth: 0.01,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.032,
      bevelSegments: 6,
      curveSegments: detail,
    }),
  )
  face.translate(0, 0, 0.04)
  group.add(new THREE.Mesh(face, glass))

  const back = keep(new THREE.SphereGeometry(0.36, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.28))
  const sensor = new THREE.Mesh(back, sensorMaterial)
  sensor.rotation.x = -Math.PI / 2
  sensor.scale.set(1, 0.5, 1)
  sensor.position.z = -0.16
  group.add(sensor)

  const crown = new THREE.Group()
  crown.position.set(WATCH_CASE_WIDTH / 2 + 0.035, 0.2, -0.085)
  group.add(crown)
  const crownBody = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.088, 0.088, 0.1, 64, 1)), crownMaterial)
  crownBody.rotation.z = Math.PI / 2
  crownBody.position.x = 0.02
  crown.add(crownBody)
  const crownCap = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.07, 0.082, 0.012, 48)), polished)
  crownCap.rotation.z = Math.PI / 2
  crownCap.position.x = 0.076
  crown.add(crownCap)
  const crownStem = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 32)), aluminium)
  crownStem.rotation.z = Math.PI / 2
  crownStem.position.x = -0.03
  crown.add(crownStem)

  const button = new THREE.Mesh(keep(new RoundedBoxGeometry(0.04, 0.27, 0.085, 4, 0.018)), aluminium)
  button.position.set(WATCH_CASE_WIDTH / 2 + 0.012, -0.17, -0.085)
  group.add(button)
  const speaker = new THREE.Mesh(keep(new RoundedBoxGeometry(0.01, 0.16, 0.018, 2, 0.004)), holeMaterial)
  speaker.position.set(-WATCH_CASE_WIDTH / 2 - 0.035, -0.05, -0.085)
  group.add(speaker)

  const strapWidth = WATCH_CASE_WIDTH * 0.8
  const strapThickness = 0.062
  const { upper, lower } = bandCurves(band)
  group.add(new THREE.Mesh(keep(strapGeometry(upper, strapWidth, strapThickness, 48)), bandMaterial))
  group.add(new THREE.Mesh(keep(strapGeometry(lower, strapWidth, strapThickness, 48)), bandMaterial))

  const across = new THREE.Vector3(1, 0, 0)
  const holeGeometry = keep(new THREE.CircleGeometry(0.028, 20))
  const place = (curve: THREE.Curve<THREE.Vector3>, u: number, geometry: THREE.BufferGeometry, material: THREE.Material, lift: number) => {
    const point = curve.getPoint(u)
    const tangent = curve.getTangent(u).normalize()
    const normal = new THREE.Vector3().crossVectors(across, tangent).normalize()
    for (const side of [1, -1]) {
      const node = new THREE.Mesh(geometry, material)
      const facing = normal.clone().multiplyScalar(side)
      node.position.copy(point).addScaledVector(facing, strapThickness / 2 + lift)
      node.lookAt(node.position.clone().add(facing))
      group.add(node)
    }
  }
  for (let index = 0; index < 7; index += 1) place(lower, 0.42 + index * 0.075, holeGeometry, holeMaterial, 0.0015)
  const pin = keep(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 24).rotateX(Math.PI / 2))
  place(upper, 0.86, pin, polished, 0.01)

  return {
    group,
    crown,
    dispose: () => {
      for (const geometry of geometries) geometry.dispose()
      for (const material of materials) material.dispose()
      ridges.dispose()
    },
  }
}
