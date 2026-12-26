import type { Point } from '../geometry/polygon.ts'

// What a player asks of their hero during one step, whatever they hold.
export interface Intent {
  // No longer than 1.
  move: Point
  // Where to strike, in radians; null leaves it to the assisted aim.
  aim: number | null
  // Held.
  attack: boolean
  // Only on the step they are pressed.
  special: boolean
  dash: boolean
}

export const IDLE: Intent = { move: { x: 0, y: 0 }, aim: null, attack: false, special: false, dash: false }
