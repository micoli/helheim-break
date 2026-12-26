import * as THREE from 'three'
import { warningOf } from '../shared/world/enemy.ts'
import { type MoveName, moveOf } from '../shared/world/rules.ts'
import type { Enemy } from '../shared/world/state.ts'
import { borderOf, fillingOf, geometryOf } from './shapes.ts'

const shapes = new Map<MoveName, { ground: THREE.BufferGeometry; filling: THREE.BufferGeometry; border: THREE.BufferGeometry }>()
const shapeOf = (move: MoveName) => {
  const known = shapes.get(move)
  if (known) return known
  const { shape } = moveOf(move)
  const made = { ground: geometryOf(shape), filling: fillingOf(shape), border: borderOf(shape) }
  shapes.set(move, made)
  return made
}

const COLOUR = 0xff3524

// What an enemy is about to hit, filling up until it lands.
class Warning {
  readonly group = new THREE.Group()
  private readonly ground = new THREE.Mesh(new THREE.BufferGeometry(), this.material(0.2))
  private readonly filling = new THREE.Mesh(new THREE.BufferGeometry(), this.material(0.42))
  private readonly border = new THREE.LineSegments(
    new THREE.BufferGeometry(),
    new THREE.LineBasicMaterial({ color: 0xff8a70, transparent: true }),
  )

  constructor() {
    this.group.add(this.ground, this.filling, this.border)
    this.group.renderOrder = 2
  }

  private material(opacity: number) {
    return new THREE.MeshBasicMaterial({ color: COLOUR, transparent: true, opacity, depthWrite: false })
  }

  show({ x, y }: { x: number; y: number }, enemy: Enemy): void {
    const { ground, filling, border } = shapeOf(enemy.move!)
    this.ground.geometry = ground
    if (this.filling.geometry !== filling) {
      this.filling.geometry = filling
      this.filling.updateMorphTargets()
    }
    this.border.geometry = border
    const done = Math.min(1, enemy.age / warningOf(enemy))
    const { kind } = moveOf(enemy.move!).shape
    if (kind === 'ring') {
      this.filling.scale.setScalar(1)
      this.filling.morphTargetInfluences![0] = done
    } else this.filling.scale.set(done, 1, kind === 'line' ? 1 : done)
    this.group.position.set(x, 0.05, y)
    this.group.rotation.y = -enemy.facing
  }

  dispose(): void {
    this.group.removeFromParent()
    for (const part of [this.ground, this.filling, this.border]) (part.material as THREE.Material).dispose()
  }
}

export class Warnings {
  readonly group = new THREE.Group()
  private readonly shown: Warning[] = []

  update(enemies: readonly Enemy[], placeOf: (enemy: Enemy) => { x: number; y: number }): void {
    const warning = enemies.filter(({ state, move }) => state === 'warning' && move)
    while (this.shown.length < warning.length) {
      const added = new Warning()
      this.shown.push(added)
      this.group.add(added.group)
    }
    this.shown.forEach((each, i) => {
      const enemy = warning[i]
      each.group.visible = !!enemy
      if (enemy) each.show(enemy.aim ?? placeOf(enemy), enemy)
    })
  }

  dispose(): void {
    for (const each of this.shown) each.dispose()
  }
}
