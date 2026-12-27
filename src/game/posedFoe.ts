import type { Point } from '../shared/geometry/polygon.ts'
import type { Enemy } from '../shared/world/state.ts'
import { Figure } from './figure.ts'
import type { Foe } from './foe.ts'
import type { Anatomy, Attitude } from './motion.ts'

const FALLEN: Attitude = { stance: 'down', progress: 0, mirrored: false, gait: 'walk', fierce: false }

export class PosedFoe extends Figure implements Foe {
  private readonly attitudeOf: (enemy: Enemy) => Attitude

  constructor(model: string, anatomy: Anatomy, scale: number, attitudeOf: (enemy: Enemy) => Attitude) {
    super(model, anatomy, scale)
    this.attitudeOf = attitudeOf
  }

  act(enemy: Enemy, at: Point, time: number, seconds: number, sunk: number): void {
    this.pose(at, enemy.facing, enemy.moving, this.attitudeOf(enemy), time, seconds, sunk)
  }

  fall(at: Point, facing: number, time: number, seconds: number): void {
    this.pose(at, facing, false, FALLEN, time, seconds)
  }
}
