import { isBossFloor } from './gates.ts'

const FIGURES = { first: 10, growth: 0.1, boss: 8 }

// For a floor finished: more when deeper, and above all when a boss held it.
export const ashesOn = (floor: number): number =>
  Math.round(FIGURES.first * (1 + (floor - 1) * FIGURES.growth) * (isBossFloor(floor) ? FIGURES.boss : 1))
