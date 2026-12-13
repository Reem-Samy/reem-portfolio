import * as THREE from 'three'

export function roundedRect(width: number, height: number, radius: number) {
  const shape = new THREE.Shape()
  const x = -width / 2
  const y = -height / 2
  shape.moveTo(x + radius, y)
  shape.lineTo(x + width - radius, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + radius)
  shape.lineTo(x + width, y + height - radius)
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  shape.lineTo(x + radius, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)
  return shape
}

export function screenGeometry(width: number, height: number, radius: number) {
  const geometry = new THREE.ShapeGeometry(roundedRect(width, height, radius), 12)
  const position = geometry.getAttribute('position')
  const uv = new Float32Array(position.count * 2)
  for (let index = 0; index < position.count; index += 1) {
    uv[index * 2] = position.getX(index) / width + 0.5
    uv[index * 2 + 1] = position.getY(index) / height + 0.5
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  return geometry
}

export function strapGeometry(curve: THREE.Curve<THREE.Vector3>, width: number, thickness: number, segments = 64) {
  const across = new THREE.Vector3(1, 0, 0)
  const positions: number[] = []
  const normals: number[] = []
  const indices: number[] = []
  const edge = new THREE.Vector3()
  const other = new THREE.Vector3()

  const pushQuad = (corners: THREE.Vector3[], normal: THREE.Vector3) => {
    const start = positions.length / 3
    for (const corner of corners) {
      positions.push(corner.x, corner.y, corner.z)
      normals.push(normal.x, normal.y, normal.z)
    }
    edge.subVectors(corners[1], corners[0])
    other.subVectors(corners[2], corners[0])
    const facing = edge.cross(other).dot(normal) >= 0
    if (facing) indices.push(start, start + 1, start + 2, start + 2, start + 1, start + 3)
    else indices.push(start, start + 2, start + 1, start + 1, start + 2, start + 3)
  }

  const ring = (u: number) => {
    const point = curve.getPoint(u)
    const tangent = curve.getTangent(u).normalize()
    const normal = new THREE.Vector3().crossVectors(across, tangent).normalize()
    const corner = (x: number, n: number) =>
      point
        .clone()
        .addScaledVector(across, (x * width) / 2)
        .addScaledVector(normal, (n * thickness) / 2)
    return { tangent, normal, corners: [corner(-1, 1), corner(1, 1), corner(1, -1), corner(-1, -1)] }
  }

  const rings = Array.from({ length: segments + 1 }, (_, step) => ring(step / segments))
  for (let step = 1; step <= segments; step += 1) {
    const previous = rings[step - 1]
    const current = rings[step]
    const normal = current.normal
    const sides: [number, number, THREE.Vector3][] = [
      [0, 1, normal.clone()],
      [1, 2, across.clone()],
      [2, 3, normal.clone().negate()],
      [3, 0, across.clone().negate()],
    ]
    for (const [a, b, faceNormal] of sides) {
      pushQuad([previous.corners[a], previous.corners[b], current.corners[a], current.corners[b]], faceNormal)
    }
  }
  const first = rings[0]
  const last = rings[segments]
  pushQuad([first.corners[0], first.corners[1], first.corners[3], first.corners[2]], first.tangent.clone().negate())
  pushQuad([last.corners[0], last.corners[1], last.corners[3], last.corners[2]], last.tangent.clone())

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setIndex(indices)
  return geometry
}
