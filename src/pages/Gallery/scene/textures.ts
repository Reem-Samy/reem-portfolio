import * as THREE from 'three'
import type { ShowcaseAsset } from '../../../data/showcase/asset'

interface Entry {
  texture: THREE.Texture
  users: number
  ready: boolean
  waiters: ((texture: THREE.Texture) => void)[]
}

export const smallSource = (asset: ShowcaseAsset) => asset.srcSet?.split(',')[0]?.trim().split(/\s+/)[0] ?? asset.src

export class TextureStore {
  private readonly loader = new THREE.TextureLoader()
  private readonly entries = new Map<string, Entry>()
  private readonly anisotropy: number
  private disposed = false
  private requested = 0
  private settled = 0
  onProgress: ((settled: number, requested: number) => void) | null = null

  constructor(renderer: THREE.WebGLRenderer) {
    this.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  }

  acquire(url: string, onReady: (texture: THREE.Texture) => void) {
    const existing = this.entries.get(url)
    if (existing) {
      existing.users += 1
      if (existing.ready) onReady(existing.texture)
      else existing.waiters.push(onReady)
      return
    }
    const texture = new THREE.Texture()
    this.requested += 1
    const settle = () => {
      this.settled += 1
      this.onProgress?.(this.settled, this.requested)
    }
    const entry: Entry = { texture, users: 1, ready: false, waiters: [onReady] }
    this.entries.set(url, entry)
    this.loader.load(
      url,
      (loaded) => {
        settle()
        if (this.disposed || !this.entries.has(url)) {
          loaded.dispose()
          return
        }
        loaded.colorSpace = THREE.SRGBColorSpace
        loaded.anisotropy = this.anisotropy
        loaded.minFilter = THREE.LinearMipmapLinearFilter
        loaded.magFilter = THREE.LinearFilter
        loaded.generateMipmaps = true
        entry.texture = loaded
        entry.ready = true
        const waiters = entry.waiters
        entry.waiters = []
        for (const waiter of waiters) waiter(loaded)
      },
      undefined,
      () => {
        settle()
        entry.waiters = []
      },
    )
  }

  release(url: string) {
    const entry = this.entries.get(url)
    if (!entry) return
    entry.users -= 1
    if (entry.users > 0) return
    this.entries.delete(url)
    entry.texture.dispose()
  }

  dispose() {
    this.disposed = true
    for (const entry of this.entries.values()) entry.texture.dispose()
    this.entries.clear()
  }
}
