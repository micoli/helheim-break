import * as THREE from 'three'
import type { Shot } from '../shared/world/state.ts'

const POOL = 64

export class Shots {
  readonly mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffa040 }), POOL)
  private readonly matrix = new THREE.Matrix4()

  constructor() {
    this.mesh.frustumCulled = false
  }

  // `ahead` is how long since the last step of the world.
  update(shots: readonly Shot[], ahead: number): void {
    this.mesh.count = Math.min(POOL, shots.length)
    shots.slice(0, POOL).forEach(({ x, y, vx, vy }, i) => {
      this.mesh.setMatrixAt(i, this.matrix.makeTranslation(x + vx * ahead, 0.9, y + vy * ahead))
    })
    this.mesh.instanceMatrix.needsUpdate = true
  }

  dispose(): void {
    this.mesh.dispose()
    this.mesh.geometry.dispose()
    ;(this.mesh.material as THREE.Material).dispose()
  }
}
