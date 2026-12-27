import * as THREE from 'three'
import type { Circle } from '../shared/world/state.ts'

const SIZE = 512
const TURN = 0.35
const GLOW_SECONDS = 0.35
const FADE_SECONDS = 0.4
// Lines of a few runes, each in a square from -1 to 1.
const RUNES = [
  'M-.4 -1V1M-.4 -1L.4 -.4M-.4 -.3L.4 .3',
  'M0 -1V1M0 -1L-.5 -.4M0 -1L.5 -.4',
  'M-.4 -1V1M-.4 -.5L.4 0L-.4 .5',
  'M-.5 -1L.5 1M.5 -1L-.5 1',
  'M0 -1V1M-.5 .3L.5 -.3',
  'M-.4 -1V1M.4 -1V1M-.4 -.4L.4 .4',
]

let texture: THREE.CanvasTexture | null = null

const paint = (): THREE.CanvasTexture => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const pen = canvas.getContext('2d')!
  const half = SIZE / 2
  pen.translate(half, half)
  pen.fillStyle = '#7f5cff38'
  pen.strokeStyle = '#d9ccff'
  pen.lineWidth = 9
  const ring = (radius: number) => {
    pen.beginPath()
    pen.arc(0, 0, radius, 0, Math.PI * 2)
  }
  ring(half - 6)
  pen.fill()
  pen.stroke()
  pen.lineWidth = 5
  ring(half * 0.68)
  pen.stroke()
  for (let i = 0; i < 12; i++) {
    pen.save()
    pen.rotate((i * Math.PI) / 6)
    pen.translate(0, -half * 0.83)
    pen.scale(24, 24)
    pen.lineWidth = 0.28
    pen.stroke(new Path2D(RUNES[i % RUNES.length]!))
    pen.restore()
  }
  const made = new THREE.CanvasTexture(canvas)
  made.colorSpace = THREE.SRGBColorSpace
  return made
}

const geometry = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)

interface Shown {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>
  // Left of the light of the last pulse.
  glow: number
}

// The circles of runes on the ground, violet where warnings are red.
export class Circles {
  readonly group = new THREE.Group()
  private readonly shown = new Map<number, Shown>()

  pulse(id: number): void {
    const shown = this.shown.get(id)
    if (shown) shown.glow = GLOW_SECONDS
  }

  update(circles: readonly Circle[], seconds: number): void {
    for (const [id, shown] of this.shown) if (!circles.some((circle) => circle.id === id)) this.discard(id, shown)
    for (const circle of circles) {
      const shown = this.shown.get(circle.id) ?? this.add(circle)
      shown.glow = Math.max(0, shown.glow - seconds)
      shown.mesh.rotation.y += TURN * seconds
      const light = shown.glow / GLOW_SECONDS
      shown.mesh.material.opacity = Math.min(1, circle.left / FADE_SECONDS) * (0.6 + 0.4 * light)
    }
  }

  private add({ id, x, y, radius }: Circle): Shown {
    texture ??= paint()
    const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false })
    const shown = { mesh: new THREE.Mesh(geometry, material), glow: GLOW_SECONDS }
    shown.mesh.position.set(x, 0.035, y)
    shown.mesh.scale.setScalar(radius)
    shown.mesh.renderOrder = 1
    this.shown.set(id, shown)
    this.group.add(shown.mesh)
    return shown
  }

  private discard(id: number, { mesh }: Shown): void {
    mesh.removeFromParent()
    mesh.material.dispose()
    this.shown.delete(id)
  }

  dispose(): void {
    for (const [id, shown] of this.shown) this.discard(id, shown)
  }
}
