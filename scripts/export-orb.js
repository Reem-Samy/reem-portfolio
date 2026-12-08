import { mkdir, writeFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { createOrbGeometry, ORB_GEOMETRY } from '../src/components/GlossyOrb/geometry.ts'
import { createOrbMaterial, ORB_MATERIAL, ORB_STUDIO } from '../src/components/GlossyOrb/material.ts'

const OUT_DIR = new URL('../src/assets/models/', import.meta.url)

globalThis.FileReader ??= class {
  readAsArrayBuffer(blob) {
    void blob.arrayBuffer().then((buffer) => {
      this.result = buffer
      this.onloadend?.()
    })
  }
}

const mesh = new THREE.Mesh(createOrbGeometry(), createOrbMaterial())
mesh.name = 'GlossyOrb'
const scene = new THREE.Scene()
scene.name = 'GlossyOrbScene'
scene.add(mesh)

const glb = await new GLTFExporter().parseAsync(scene, { binary: true })
await mkdir(OUT_DIR, { recursive: true })
await writeFile(new URL('orb.glb', OUT_DIR), Buffer.from(glb))

const settings = {
  note:
    'Settings used to build orb.glb. Lighting is an environment map made from these emissive panels ' +
    '(see src/components/GlossyOrb/material.ts); glTF files do not carry environment lighting.',
  geometry: ORB_GEOMETRY,
  material: ORB_MATERIAL,
  studio: ORB_STUDIO,
}
await writeFile(new URL('orb.settings.json', OUT_DIR), `${JSON.stringify(settings, null, 2)}\n`)

const vertices = mesh.geometry.getAttribute('position').count
const triangles = (mesh.geometry.index?.count ?? vertices) / 3
console.log(
  `orb.glb: ${vertices.toLocaleString()} vertices, ${triangles.toLocaleString()} triangles, ` +
    `${(glb.byteLength / 1024).toFixed(0)} KB`,
)
