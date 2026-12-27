import * as THREE from 'three'
import { angleGap } from '../shared/geometry/angle.ts'
import type { Point } from '../shared/geometry/polygon.ts'
import { meshesOf } from './models.ts'
import { createBlob } from './shapes.ts'

// How fast a body follows the way it faces.
const TURN_RATE = 26
const FLASH_SECONDS = 0.12
const CHILLED = new THREE.Color(0.55, 0.85, 1.35)

export interface Shadow {
  width: number
  length: number
}

// Whoever stands in a room, however their model is animated.
export abstract class Body {
  readonly group = new THREE.Group()
  protected readonly posture = new THREE.Group()
  protected readonly blob: THREE.Mesh
  protected isDisposed = false
  private material: THREE.MeshLambertMaterial | null = null
  private facing: number | null = null
  private flash = 0
  private isChilled = false

  constructor(scale: number, shadow: Shadow) {
    this.posture.scale.setScalar(scale)
    this.blob = createBlob(shadow.width * scale, shadow.length * scale)
    this.group.add(this.posture, this.blob)
  }

  protected paint(object: THREE.Object3D): void {
    for (const mesh of meshesOf(object)) {
      this.material ??= (mesh.material as THREE.MeshLambertMaterial).clone()
      mesh.material = this.material
    }
  }

  // Gives how far that is from where they were.
  protected place({ x, y }: Point, facing: number, seconds: number, spin = 0): number {
    const gap = Math.hypot(x - this.group.position.x, y - this.group.position.z)
    this.facing = this.facing === null ? facing : this.facing + angleGap(facing, this.facing) * Math.min(1, seconds * TURN_RATE)
    this.group.position.set(x, 0, y)
    this.posture.rotation.set(0, Math.PI / 2 - this.facing + spin, 0)
    this.blob.rotation.y = this.posture.rotation.y
    return gap
  }

  protected sink(sunk: number): void {
    this.posture.position.y = -sunk
    this.blob.visible = sunk < 0.5
  }

  protected glow(seconds: number): void {
    if (!this.material) return
    this.flash = Math.max(0, this.flash - seconds)
    // The emissive map only lights a few parts, hence the whole colour.
    if (this.flash > 0) this.material.color.setScalar(6)
    else if (this.isChilled) this.material.color.copy(CHILLED)
    else this.material.color.setScalar(1)
  }

  hit(): void {
    this.flash = FLASH_SECONDS
  }

  chill(isChilled: boolean): void {
    this.isChilled = isChilled
  }

  // The glow of their eyes, from 1 to 0 once out.
  shine(share: number): void {
    // Below zero, it takes away the bright paint under the glow, which would still look lit.
    if (this.material?.emissiveMap) this.material.emissive.setScalar(share * 2 - 1)
  }

  fade(opacity: number): void {
    if (!this.material) return
    this.material.transparent = opacity < 1
    this.material.opacity = opacity
    ;(this.blob.material as THREE.Material).opacity = opacity * 0.45
  }

  dispose(): void {
    this.isDisposed = true
    this.material?.dispose()
    ;(this.blob.material as THREE.Material).dispose()
    this.group.removeFromParent()
  }
}
