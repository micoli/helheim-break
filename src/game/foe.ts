import type { Point } from '../shared/geometry/polygon.ts'
import type { Enemy } from '../shared/world/state.ts'
import type { Body } from './body.ts'

// An enemy as it is drawn. `sunk` is how deep in the ground they still are.
export interface Foe extends Body {
  act(enemy: Enemy, at: Point, time: number, seconds: number, sunk: number): void
  // Once beaten.
  fall(at: Point, facing: number, time: number, seconds: number): void
}
