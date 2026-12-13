import * as THREE from 'three'
import type { ScreenCrop, StationScreen } from '../../../data/gallery/showroom'
import type { ShowcaseAsset } from '../../../data/showcase/asset'
import { smallSource, type TextureStore } from './textures'

const VERTEX = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const FRAGMENT = `
uniform sampler2D mapA;
uniform sampler2D mapB;
uniform vec4 cropA;
uniform vec4 cropB;
uniform vec4 fitA;
uniform vec4 fitB;
uniform vec3 fillA;
uniform vec3 fillB;
uniform vec3 seamColor;
uniform float mixValue;
uniform float power;
varying vec2 vUv;

vec3 sampleScreen(sampler2D map, vec4 crop, vec4 fit, vec3 fill) {
  float hRel = fit.x;
  float fromTop = 1.0 - vUv.y;
  float imageTop = hRel >= 1.0
    ? (fit.y * (hRel - 1.0) + fromTop) / hRel
    : (fromTop - fit.z * (1.0 - hRel)) / hRel;
  if (imageTop < 0.0 || imageTop > 1.0) return fill;
  vec2 uv = vec2(crop.x + vUv.x * crop.z, crop.y + (1.0 - imageTop) * crop.w);
  vec4 color = texture2D(map, uv);
  return mix(fill, color.rgb, color.a);
}

void main() {
  vec3 a = sampleScreen(mapA, cropA, fitA, fillA);
  vec3 b = sampleScreen(mapB, cropB, fitB, fillB);
  float edge = mixValue * 1.5 - 0.25;
  float position = vUv.x * 0.8 + (1.0 - vUv.y) * 0.2;
  float reveal = 1.0 - smoothstep(edge - 0.06, edge + 0.06, position);
  vec3 color = mix(a, b, reveal);
  float seam = (1.0 - abs(reveal - 0.5) * 2.0) * step(0.001, mixValue) * step(mixValue, 0.999);
  color += seamColor * seam * 0.22;
  gl_FragColor = vec4(color * power, 1.0);
  #include <colorspace_fragment>
}
`

const FULL_CROP: ScreenCrop = { x: 0, y: 0, width: 1, height: 1 }
const ACCENT = new THREE.Color('#ff641c')

interface Slot {
  url: string | null
  texture: THREE.Texture | null
}

export type ScreenPick = (screen: StationScreen) => ShowcaseAsset

export class ScreenSurface {
  readonly material: THREE.ShaderMaterial
  readonly aspect: number
  private readonly store: TextureStore
  private readonly screens: StationScreen[]
  private readonly pick: ScreenPick
  private readonly placeholder: THREE.Texture
  private readonly slots: [Slot, Slot] = [
    { url: null, texture: null },
    { url: null, texture: null },
  ]
  private shown = -1
  private pending = -1
  private transition = 0
  private transitioning = false
  private full = false
  private scrollTarget = 0
  private scrollValue = 0
  private disposed = false

  constructor(store: TextureStore, screens: StationScreen[], aspect: number, placeholder: THREE.Texture, pick: ScreenPick = (screen) => screen.image) {
    this.store = store
    this.screens = screens
    this.aspect = aspect
    this.pick = pick
    this.placeholder = placeholder
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        mapA: { value: placeholder },
        mapB: { value: placeholder },
        cropA: { value: new THREE.Vector4(0, 0, 1, 1) },
        cropB: { value: new THREE.Vector4(0, 0, 1, 1) },
        fitA: { value: new THREE.Vector4(1, 0, 0, 0) },
        fitB: { value: new THREE.Vector4(1, 0, 0, 0) },
        fillA: { value: new THREE.Color(0x050506) },
        fillB: { value: new THREE.Color(0x050506) },
        seamColor: { value: ACCENT.clone() },
        mixValue: { value: 0 },
        power: { value: 0 },
      },
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      toneMapped: false,
      fog: false,
    })
  }

  get index() {
    return this.pending >= 0 ? this.pending : Math.max(0, this.shown)
  }

  get count() {
    return this.screens.length
  }

  get scrollable() {
    const screen = this.screens[this.index]
    return screen ? this.heightRatio(screen) > 1.001 : false
  }

  get scroll() {
    return this.scrollTarget
  }

  setPower(value: number) {
    this.material.uniforms.power.value = value
  }

  setFull(full: boolean) {
    if (this.full === full) return
    this.full = full
    if (this.shown >= 0 && this.pending < 0) this.load(0, this.shown, () => undefined)
  }

  show(index: number, immediate = false) {
    if (this.screens.length === 0) return
    const next = ((index % this.screens.length) + this.screens.length) % this.screens.length
    if (next === this.index && this.shown >= 0) return
    if (this.shown < 0 || immediate) {
      this.pending = -1
      this.transitioning = false
      this.transition = 0
      this.material.uniforms.mixValue.value = 0
      this.shown = next
      this.scrollTarget = 0
      this.scrollValue = 0
      this.load(0, next, () => undefined)
      return
    }
    this.pending = next
    this.transitioning = false
    this.material.uniforms.mixValue.value = 0
    this.load(1, next, () => {
      if (this.pending !== next) return
      this.transition = 0
      this.transitioning = true
    })
  }

  scrollBy(screens: number) {
    const screen = this.screens[this.index]
    const span = screen ? this.heightRatio(screen) - 1 : 0
    if (span <= 0.001 || this.pending >= 0) return screens
    const before = this.scrollTarget
    this.scrollTarget = THREE.MathUtils.clamp(before + screens / span, 0, 1)
    return screens - (this.scrollTarget - before) * span
  }

  setScroll(value: number) {
    this.scrollTarget = THREE.MathUtils.clamp(value, 0, 1)
  }

  update(delta: number, reduced: boolean) {
    const uniforms = this.material.uniforms
    this.scrollValue = reduced ? this.scrollTarget : THREE.MathUtils.damp(this.scrollValue, this.scrollTarget, 7, delta)
    ;(uniforms.fitA.value as THREE.Vector4).y = this.scrollValue
    if (!this.transitioning) return
    this.transition = reduced ? 1 : Math.min(1, this.transition + delta / 0.85)
    const eased = this.transition < 0.5 ? 4 * this.transition ** 3 : 1 - (-2 * this.transition + 2) ** 3 / 2
    uniforms.mixValue.value = eased
    if (this.transition < 1) return
    this.transitioning = false
    this.swap()
  }

  dispose() {
    this.disposed = true
    for (const slot of this.slots) {
      if (slot.url) this.store.release(slot.url)
      slot.url = null
    }
    this.material.dispose()
  }

  private heightRatio(screen: StationScreen) {
    const asset = this.pick(screen)
    const crop = screen.crop ?? FULL_CROP
    const imageAspect = (asset.width * crop.width) / (asset.height * crop.height)
    return this.aspect / imageAspect
  }

  private swap() {
    const uniforms = this.material.uniforms
    const [first, second] = this.slots
    if (first.url) this.store.release(first.url)
    first.url = second.url
    first.texture = second.texture
    second.url = null
    second.texture = null
    uniforms.mapA.value = first.texture ?? this.placeholder
    ;(uniforms.cropA.value as THREE.Vector4).copy(uniforms.cropB.value as THREE.Vector4)
    ;(uniforms.fitA.value as THREE.Vector4).copy(uniforms.fitB.value as THREE.Vector4)
    ;(uniforms.fillA.value as THREE.Color).copy(uniforms.fillB.value as THREE.Color)
    uniforms.mixValue.value = 0
    this.shown = this.pending
    this.pending = -1
    this.scrollTarget = 0
    this.scrollValue = 0
    ;(uniforms.fitA.value as THREE.Vector4).y = 0
  }

  private load(slotIndex: 0 | 1, index: number, onReady: () => void) {
    const screen = this.screens[index]
    const asset = this.pick(screen)
    const url = this.full ? asset.src : smallSource(asset)
    const slot = this.slots[slotIndex]
    const previous = slot.url
    slot.url = url
    this.store.acquire(url, (texture) => {
      if (this.disposed || slot.url !== url) return
      slot.texture = texture
      this.applySlot(slotIndex, screen, texture)
      onReady()
    })
    if (previous) this.store.release(previous)
  }

  private applySlot(slotIndex: 0 | 1, screen: StationScreen, texture: THREE.Texture) {
    const uniforms = this.material.uniforms
    const key = slotIndex === 0 ? 'A' : 'B'
    const crop = screen.crop ?? FULL_CROP
    uniforms[`map${key}`].value = texture
    ;(uniforms[`crop${key}`].value as THREE.Vector4).set(crop.x, crop.y, crop.width, crop.height)
    const ratio = this.heightRatio(screen)
    const fit = uniforms[`fit${key}`].value as THREE.Vector4
    fit.set(ratio, slotIndex === 0 ? this.scrollValue : 0, screen.fill ? 0 : 0.5, 0)
    ;(uniforms[`fill${key}`].value as THREE.Color).set(screen.fill ?? '#050506')
  }
}
