import * as THREE from 'three'
import { distance } from '../shared/geometry/polygon.ts'
import type { Door } from '../shared/room/compile.ts'
import type { DoorOffer } from '../shared/world/run.ts'
import { signOf } from './signs.ts'

const HEIGHT = 2.5
const OPEN_SECONDS = 0.7
const COLOURS = { frame: 0xb08a4a, leaf: 0x5a3f28 }

export class DoorMesh {
  readonly group = new THREE.Group()
  private readonly leaf: THREE.Mesh
  private readonly light: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>
  private readonly sign: THREE.Sprite
  private offer: DoorOffer | null = null
  private open = 0

  constructor({ a, b, centre, inwards }: Door) {
    const width = distance(a, b)
    const frame = new THREE.MeshLambertMaterial({ color: COLOURS.frame })
    const post = new THREE.BoxGeometry(0.28, HEIGHT, 0.5)
    for (const side of [-1, 1]) {
      const mesh = new THREE.Mesh(post, frame)
      mesh.position.set((side * width) / 2, HEIGHT / 2, 0)
      this.group.add(mesh)
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(width + 0.32, 0.36, 0.54), frame)
    lintel.position.y = HEIGHT + 0.18
    this.leaf = new THREE.Mesh(new THREE.BoxGeometry(width, HEIGHT, 0.2), new THREE.MeshLambertMaterial({ color: COLOURS.leaf }))
    this.light = new THREE.Mesh(new THREE.PlaneGeometry(width, HEIGHT), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }))
    this.light.position.set(0, HEIGHT / 2, 0.02)
    this.sign = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, transparent: true }))
    this.sign.scale.setScalar(1.5)
    this.sign.renderOrder = 5
    this.group.add(lintel, this.leaf, this.light, this.sign)
    this.group.position.set(centre.x, 0, centre.y)
    this.group.rotation.y = Math.atan2(inwards.x, inwards.y)
    this.show(null)
  }

  // What it leads to; null keeps it shut.
  show(offer: DoorOffer | null): void {
    this.offer = offer
    this.sign.visible = offer !== null
    if (!offer) return
    const { color, texture } = signOf(offer)
    this.light.material.color.set(color)
    ;(this.sign.material as THREE.SpriteMaterial).map = texture
    ;(this.sign.material as THREE.SpriteMaterial).needsUpdate = true
  }

  update(time: number, seconds: number): void {
    this.open = this.offer ? Math.min(1, this.open + seconds / OPEN_SECONDS) : 0
    this.leaf.position.y = HEIGHT / 2 - this.open * (HEIGHT + 0.05)
    this.leaf.visible = this.open < 1
    this.light.material.opacity = this.open * (0.55 + Math.sin(time * 3) * 0.12)
    this.sign.position.set(0, HEIGHT * 0.55 + Math.sin(time * 2) * 0.08, 0.6)
  }
}
