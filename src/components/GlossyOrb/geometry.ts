import * as THREE from 'three'

export interface OrbGeometrySettings {
  radius: number
  widthSegments: number
  heightSegments: number
}

export const ORB_GEOMETRY: OrbGeometrySettings = {
  radius: 1,
  widthSegments: 128,
  heightSegments: 64,
}

export const createOrbGeometry = (settings: OrbGeometrySettings = ORB_GEOMETRY) => {
  const geometry = new THREE.SphereGeometry(settings.radius, settings.widthSegments, settings.heightSegments)
  geometry.name = 'GlossyOrb'
  return geometry
}
