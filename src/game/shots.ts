import * as THREE from 'three'
import type { Foe, Shot } from '../shared/world/state.ts'

const POOL = 64
const PLAIN = new THREE.Color(0xffa040)
const COLOURS: Partial<Record<Foe, THREE.Color>> = { 'gale-shooter': new THREE.Color(0xbfeaff), summoner: new THREE.Color(0xc07bff) }

export class Shots {
  readonly mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial(), POOL)
  private readonly matrix = new THREE.Matrix4()

  constructor() {
    this.mesh.frustumCulled = false
  }

  // `ahead` is how long since the last step of the world.
  update(shots: readonly Shot[], ahead: number): void {
    this.mesh.count = Math.min(POOL, shots.length)
    shots.slice(0, POOL).forEach(({ x, y, vx, vy, by }, i) => {
      this.mesh.setMatrixAt(i, this.matrix.makeTranslation(x + vx * ahead, 0.9, y + vy * ahead))
      this.mesh.setColorAt(i, COLOURS[by] ?? PLAIN)
    })
    this.mesh.instanceMatrix.needsUpdate = true
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true
  }

  dispose(): void {
    this.mesh.dispose()
    this.mesh.geometry.dispose()
    ;(this.mesh.material as THREE.Material).dispose()
  }
}
