import * as THREE from 'three'

const SECONDS = 0.7
const POOL = 24
const SIZES = { small: 0.85, big: 1.25, huge: 1.75 }

export type NumberSize = keyof typeof SIZES

interface Shown {
  sprite: THREE.Sprite
  age: number
  size: NumberSize
}

const textures = new Map<string, THREE.Texture>()

const textureOf = (text: string, color: string) => {
  const key = `${text}${color}`
  const known = textures.get(key)
  if (known) return known
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 64
  const pen = canvas.getContext('2d')!
  pen.font = '900 46px system-ui'
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  pen.lineWidth = 9
  pen.strokeStyle = '#14121a'
  pen.strokeText(text, 64, 34)
  pen.fillStyle = color
  pen.fillText(text, 64, 34)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  textures.set(key, texture)
  return texture
}

// The damage done, floating up from whoever takes it.
export class Numbers {
  readonly group = new THREE.Group()
  private readonly pool: Shown[] = Array.from({ length: POOL }, () => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false }))
    sprite.visible = false
    sprite.renderOrder = 6
    this.group.add(sprite)
    return { sprite, age: Infinity, size: 'small' }
  })
  private next = 0

  add({ x, y }: { x: number; y: number }, amount: number, color: string, size: NumberSize, mark = ''): void {
    const shown = this.pool[this.next]!
    this.next = (this.next + 1) % POOL
    shown.age = 0
    shown.size = size
    shown.sprite.material.map = textureOf(`${Math.max(1, Math.round(amount))}${mark}`, color)
    shown.sprite.material.needsUpdate = true
    shown.sprite.position.set(x + (Math.random() - 0.5) * 0.5, 2, y + (Math.random() - 0.5) * 0.5)
  }

  update(seconds: number): void {
    for (const shown of this.pool) {
      shown.age += seconds
      shown.sprite.visible = shown.age < SECONDS
      if (!shown.sprite.visible) continue
      const done = shown.age / SECONDS
      shown.sprite.position.y = 2 + Math.sqrt(done) * 0.9
      shown.sprite.material.opacity = 1 - done ** 3
      const size = SIZES[shown.size] * (1 + Math.max(0, 0.15 - shown.age) * 4)
      shown.sprite.scale.set(size * 1.4, size * 0.7, 1)
    }
  }

  dispose(): void {
    for (const { sprite } of this.pool) sprite.material.dispose()
  }
}
