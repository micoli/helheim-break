import * as THREE from 'three'
import type { Arrow } from '../shared/world/state.ts'
import type { ArrowLook } from '../shared/world/weapons.ts'

const POOL = 48
const HEIGHT = 0.95
// Along the way it flies, upwards, then across, before the radius of the arrow counts.
const LOOKS: Record<ArrowLook, { color: number; size: (radius: number) => [number, number, number]; spin: number }> = {
  arrow: { color: 0xeafcff, size: () => [1, 0.1, 0.1], spin: 0 },
  rune: { color: 0x9a7bff, size: (radius) => [radius * 0.6, radius * 1.5, radius * 1.5], spin: 9 },
}

// Those of heroes, pale or violet where the shots of enemies are orange.
export class Arrows {
  readonly mesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.5), new THREE.MeshBasicMaterial(), POOL)
  private readonly place = new THREE.Object3D()
  private readonly tint = new THREE.Color()

  constructor() {
    this.mesh.frustumCulled = false
    this.place.rotation.order = 'YXZ'
    for (let i = 0; i < POOL; i++) this.mesh.setColorAt(i, this.tint)
  }

  // `ahead` is how long since the last step of the world.
  update(arrows: readonly Arrow[], ahead: number): void {
    const { mesh, place, tint } = this
    mesh.count = Math.min(POOL, arrows.length)
    arrows.slice(0, POOL).forEach(({ x, y, angle, speed, radius, look, flown }, i) => {
      const { color, size, spin } = LOOKS[look]
      place.position.set(x + Math.cos(angle) * speed * ahead, HEIGHT, y + Math.sin(angle) * speed * ahead)
      place.rotation.set((flown / speed) * spin, -angle, 0)
      place.scale.set(...size(radius))
      place.updateMatrix()
      mesh.setMatrixAt(i, place.matrix)
      mesh.setColorAt(i, tint.setHex(color))
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor!.needsUpdate = true
  }

  dispose(): void {
    this.mesh.dispose()
    this.mesh.geometry.dispose()
    ;(this.mesh.material as THREE.Material).dispose()
  }
}
