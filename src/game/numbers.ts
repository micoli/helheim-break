import * as THREE from 'three'

const SECONDS = { number: 0.7, word: 1.1 }
const POOL = 24
const SIZES = { small: 0.85, big: 1.25, huge: 1.75 }

export type NumberSize = keyof typeof SIZES

interface Shown {
  sprite: THREE.Sprite
  age: number
  size: NumberSize
  lasts: number
  height: number
}

const FONT = '900 46px system-ui'

const textures = new Map<string, THREE.Texture>()

const textureOf = (text: string, color: string) => {
  const key = `${text}${color}`
  const known = textures.get(key)
  if (known) return known
  const canvas = document.createElement('canvas')
  const pen = canvas.getContext('2d')!
  pen.font = FONT
  canvas.width = Math.max(128, Math.ceil(pen.measureText(text).width) + 18)
  canvas.height = 64
  // A new size resets the pen.
  pen.font = FONT
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  pen.lineWidth = 9
  pen.strokeStyle = '#14121a'
  pen.strokeText(text, canvas.width / 2, 34)
  pen.fillStyle = color
  pen.fillText(text, canvas.width / 2, 34)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  textures.set(key, texture)
  return texture
}

// The damage done and the names of combinations, floating up from whoever takes them.
export class Numbers {
  readonly group = new THREE.Group()
  private readonly pool: Shown[] = Array.from({ length: POOL }, () => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false }))
    sprite.visible = false
    sprite.renderOrder = 6
    this.group.add(sprite)
    return { sprite, age: Infinity, size: 'small', lasts: SECONDS.number, height: 2 }
  })
  private next = 0

  add({ x, y }: { x: number; y: number }, amount: number, color: string, size: NumberSize, mark = ''): void {
    this.show({ x, y }, `${Math.max(1, Math.round(amount))}${mark}`, color, size, 2, SECONDS.number)
  }

  // Above the numbers, and for longer.
  say(at: { x: number; y: number }, text: string, color: string): void {
    this.show(at, text, color, 'small', 2.9, SECONDS.word)
  }

  private show({ x, y }: { x: number; y: number }, text: string, color: string, size: NumberSize, height: number, lasts: number): void {
    const shown = this.pool[this.next]!
    this.next = (this.next + 1) % POOL
    shown.age = 0
    shown.size = size
    shown.lasts = lasts
    shown.height = height
    shown.sprite.material.map = textureOf(text, color)
    shown.sprite.material.needsUpdate = true
    shown.sprite.position.set(x + (Math.random() - 0.5) * 0.5, height, y + (Math.random() - 0.5) * 0.5)
  }

  update(seconds: number): void {
    for (const shown of this.pool) {
      shown.age += seconds
      shown.sprite.visible = shown.age < shown.lasts
      if (!shown.sprite.visible) continue
      const done = shown.age / shown.lasts
      shown.sprite.position.y = shown.height + Math.sqrt(done) * 0.9
      shown.sprite.material.opacity = 1 - done ** 3
      const size = SIZES[shown.size] * (1 + Math.max(0, 0.15 - shown.age) * 4)
      const { width, height } = shown.sprite.material.map!.image as HTMLCanvasElement
      shown.sprite.scale.set((size * 0.7 * width) / height, size * 0.7, 1)
    }
  }

  dispose(): void {
    for (const { sprite } of this.pool) sprite.material.dispose()
  }
}
