import * as THREE from 'three'
import type { Point } from '../shared/geometry/polygon.ts'
import type { GameEvent } from '../shared/world/state.ts'
import { ARMS } from './arms.ts'
import { geometryOf, sector } from './shapes.ts'

interface Trail {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>
  age: number
  lasts: number
  grows: boolean
}

// The marks blows leave in the air for an instant.
export class Trails {
  readonly group = new THREE.Group()
  private trails: Trail[] = []

  private add(geometry: THREE.BufferGeometry, color: number, lasts: number, grows: boolean) {
    const material = new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.renderOrder = 4
    this.group.add(mesh)
    this.trails.push({ mesh, age: 0, lasts, grows })
    return mesh
  }

  swing({ x, y, angle, reach, half, weapon, blow }: Extract<GameEvent, { type: 'swing' }>): void {
    const { trail } = ARMS[weapon].blows[blow]!
    if (!trail) return
    const { inner, color, lasts } = trail
    const mesh = this.add(sector(reach * inner, reach, half), color, lasts, false)
    mesh.position.set(x, 0.85, y)
    mesh.rotation.y = -angle
  }

  ring({ x, y }: { x: number; y: number }, radius: number, color: number): void {
    this.add(sector(radius * 0.72, radius, Math.PI), color, 0.32, true).position.set(x, 0.3, y)
  }

  // The way someone went through in an instant.
  streak(from: Point, to: Point, width: number, color: number): void {
    const length = Math.hypot(to.x - from.x, to.y - from.y)
    if (length < 0.1) return
    const mesh = this.add(geometryOf({ kind: 'line', length, width }), color, 0.3, false)
    mesh.position.set(from.x, 0.5, from.y)
    mesh.rotation.y = -Math.atan2(to.y - from.y, to.x - from.x)
  }

  update(seconds: number): void {
    for (const trail of this.trails) {
      trail.age += seconds
      const done = Math.min(1, trail.age / trail.lasts)
      trail.mesh.material.opacity = 0.8 * (1 - done) ** 1.5
      if (trail.grows) trail.mesh.scale.setScalar(0.35 + 0.65 * Math.sqrt(done))
    }
    this.trails.filter(({ age, lasts }) => age >= lasts).forEach(discard)
    this.trails = this.trails.filter(({ age, lasts }) => age < lasts)
  }

  dispose(): void {
    this.trails.forEach(discard)
    this.trails = []
  }
}

const discard = ({ mesh }: Trail): void => {
  mesh.removeFromParent()
  mesh.geometry.dispose()
  mesh.material.dispose()
}
