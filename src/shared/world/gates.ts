import { STRETCH, stretchOf } from './bosses.ts'
import { budgetOf, FLOORS } from './fight.ts'
import { dropOf, rewardOn } from './hacksilver.ts'
import { HALT, ROOMS_PER_FLOOR } from './rules.ts'

export const STRETCHES = FLOORS / STRETCH

export const firstFloorOf = (stretch: number): number => (stretch - 1) * STRETCH + 1

export const isBossFloor = (floor: number): boolean => floor % STRETCH === 0

// The share of rooms whose reward is hacksilver, as in the whole runs of the simulated player.
const SILVER_ROOMS = 0.55

// What the hacksilver won on a floor comes to. Every enemy gives as much as it costs in the budget of a fight.
export const usualHacksilverOn = (floor: number): number => {
  const fights = isBossFloor(floor) ? ROOMS_PER_FLOOR - 1 : ROOMS_PER_FLOOR
  const boss = isBossFloor(floor) ? dropOf('boss', floor) : 0
  return fights * budgetOf(floor) * dropOf('rusher', floor) + ROOMS_PER_FLOOR * SILVER_ROOMS * rewardOn(floor) + boss
}

const HACKSILVER_SHARE = 0.6

// Less than climbing there would give, or nobody would climb.
export const gateHacksilver = (stretch: number): number => {
  const skipped = Array.from({ length: firstFloorOf(stretch) - 1 }, (_, i) => usualHacksilverOn(i + 1))
  return Math.round(skipped.reduce((sum, won) => sum + won, 0) * HACKSILVER_SHARE)
}

export const gatePoints = (stretch: number): number => (stretch - 1) * STRETCH * HALT.points

export const gateAfter = (floor: number): number => Math.min(STRETCHES, stretchOf(floor) + 1)
