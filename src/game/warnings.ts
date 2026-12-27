import * as THREE from 'three'
import type { Point } from '../shared/geometry/polygon.ts'
import { warningOf } from '../shared/world/enemy.ts'
import { isComing } from '../shared/world/hazard.ts'
import { moveOf, type Shape } from '../shared/world/rules.ts'
import type { Enemy, Hazard, HazardLook } from '../shared/world/state.ts'
import { borderOf, fillingOf, geometryOf, type SharpShape } from './shapes.ts'
import { Vapour } from './vapour.ts'

const shapes = new Map<string, { ground: THREE.BufferGeometry; filling: THREE.BufferGeometry; border: THREE.BufferGeometry }>()
const shapeOf = (shape: SharpShape) => {
  const key = Object.values(shape).join()
  const known = shapes.get(key)
  if (known) return known
  const made = { ground: geometryOf(shape), filling: fillingOf(shape), border: borderOf(shape) }
  shapes.set(key, made)
  return made
}

interface Tone {
  fill: number
  border: number
}
const COMING: Tone = { fill: 0xff3524, border: 0xff8a70 }
// What stays on the ground, which hurts as long as it is there.
export const LEFT: Record<HazardLook, Tone> = {
  blow: COMING,
  venom: { fill: 0x7ddc1f, border: 0xd2ff7a },
  fire: { fill: 0xff7a14, border: 0xffd166 },
  frost: { fill: 0x4fc3ff, border: 0xd9f4ff },
  feather: { fill: 0xd8c48a, border: 0xfff0c4 },
}
const FADE_SECONDS = 0.3

interface Threat {
  at: Point
  facing: number
  shape: Shape
  // From 0 to 1, when it lands.
  done: number
  tone: Tone
  opacity: number
}

const threatOf = (hazard: Hazard): Threat => {
  const { x, y, facing, shape, age, fuse, lasts, look } = hazard
  const threat = { at: { x, y }, facing, shape }
  if (isComing(hazard)) return { ...threat, done: age / fuse, tone: COMING, opacity: 1 }
  return { ...threat, done: 1, tone: LEFT[look], opacity: Math.min(1, (fuse + lasts - age) / FADE_SECONDS) }
}

// What is about to be hit, filling up until it lands, or what still hurts there.
class Warning {
  readonly group = new THREE.Group()
  private readonly ground = new THREE.Mesh(new THREE.BufferGeometry(), this.material())
  private readonly filling = new THREE.Mesh(new THREE.BufferGeometry(), this.material())
  private readonly border = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ transparent: true }))

  private readonly sharp = new THREE.Group()
  private readonly vapour = new Vapour()

  constructor() {
    this.sharp.add(this.ground, this.filling, this.border)
    this.group.add(this.sharp, this.vapour.mesh)
    this.group.renderOrder = 2
  }

  private material() {
    return new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })
  }

  show({ at, facing, shape, done, tone, opacity }: Threat, time: number): void {
    this.group.position.set(at.x, 0.05, at.y)
    this.group.rotation.y = -facing
    this.sharp.visible = shape.kind !== 'line'
    this.vapour.mesh.visible = shape.kind === 'line'
    if (shape.kind === 'line') return this.vapour.show(shape, tone.fill, opacity, done, time)
    const { ground, filling, border } = shapeOf(shape)
    this.ground.geometry = ground
    if (this.filling.geometry !== filling) {
      this.filling.geometry = filling
      this.filling.updateMorphTargets()
    }
    this.border.geometry = border
    if (shape.kind === 'ring') {
      this.filling.scale.setScalar(1)
      this.filling.morphTargetInfluences![0] = done
    } else this.filling.scale.set(done, 1, done)
    this.colour(this.ground.material, tone.fill, 0.2 * opacity)
    this.colour(this.filling.material, tone.fill, 0.42 * opacity)
    this.colour(this.border.material, tone.border, opacity)
  }

  private colour(material: THREE.MeshBasicMaterial | THREE.LineBasicMaterial, color: number, opacity: number): void {
    material.color.setHex(color)
    material.opacity = opacity
  }

  dispose(): void {
    this.group.removeFromParent()
    this.vapour.dispose()
    for (const { material } of [this.ground, this.filling, this.border]) material.dispose()
  }
}

export class Warnings {
  readonly group = new THREE.Group()
  private readonly shown: Warning[] = []

  update(enemies: readonly Enemy[], hazards: readonly Hazard[], placeOf: (enemy: Enemy) => Point, time: number): void {
    const announced = enemies
      .filter(({ state, move }) => state === 'warning' && move)
      .map((enemy): Threat => {
        const done = Math.min(1, enemy.age / warningOf(enemy))
        return { at: enemy.aim ?? placeOf(enemy), facing: enemy.facing, shape: moveOf(enemy.move!).shape, done, tone: COMING, opacity: 1 }
      })
    const threats = [...announced, ...hazards.map(threatOf)]
    while (this.shown.length < threats.length) {
      const added = new Warning()
      this.shown.push(added)
      this.group.add(added.group)
    }
    this.shown.forEach((each, i) => {
      const threat = threats[i]
      each.group.visible = !!threat
      if (threat) each.show(threat, time)
    })
  }

  dispose(): void {
    for (const each of this.shown) each.dispose()
  }
}
