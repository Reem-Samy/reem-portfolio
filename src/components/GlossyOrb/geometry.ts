import * as THREE from 'three'

/**
 * Orb geometry: a smooth UV sphere. Dense enough that reflections stay
 * perfectly round even up close, light enough for any device (≈ 8.4k
 * vertices). Kept free of DOM and relative imports so the Node export script
 * (`scripts/export-orb.js`) can load it directly.
 */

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
