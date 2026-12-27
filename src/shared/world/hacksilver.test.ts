import { describe, expect, it } from 'vitest'
import { chanceOf } from '../random.ts'
import { ENEMY_KINDS } from '../room/schema.ts'
import { FLOORS, fightOf } from './fight.ts'
import { dropOf, healPriceOn, rewardOn, wholeOf } from './hacksilver.ts'
import { ROOMS_PER_FLOOR } from './run.ts'

const ALL_FLOORS = Array.from({ length: FLOORS }, (_, i) => i + 1)
const SEEDS = Array.from({ length: 40 }, (_, i) => i)
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

// What the enemies of a room drop, on average.
const dropsOn = (floor: number): number =>
  sum(
    SEEDS.flatMap((seed) => fightOf(chanceOf(seed), floor, 'fight').waves).map((wave) =>
      sum(ENEMY_KINDS.map((kind) => (wave[kind] ?? 0) * dropOf(kind, floor))),
    ),
  ) / SEEDS.length

// Half of the doors but the last offer a floor item instead.
const SILVER_DOORS = 1 + (ROOMS_PER_FLOOR - 1) / 2

// What a floor gives to whoever takes hacksilver wherever it is offered.
const incomeOn = (floor: number): number => ROOMS_PER_FLOOR * dropsOn(floor) + SILVER_DOORS * rewardOn(floor)

describe('hacksilver', () => {
  it('comes more from strong enemies, and from deep floors', () => {
    const { rusher, shooter, brute, boss } = Object.fromEntries(ENEMY_KINDS.map((kind) => [kind, dropOf(kind, 1)])) as Record<
      string,
      number
    >
    expect([rusher, shooter, brute, boss]).toEqual([rusher, shooter, brute, boss].sort((a, b) => a! - b!))
    for (const kind of ENEMY_KINDS) expect(dropOf(kind, 10)).toBeGreaterThan(dropOf(kind, 1))
  })

  it('comes more from the reward of a room than from its enemies', () => {
    for (const floor of ALL_FLOORS) expect(rewardOn(floor), `floor ${floor}`).toBeGreaterThan(dropsOn(floor) * 1.3)
  })

  it('pays for a full heal at every second halt, with something left', () => {
    for (const floor of ALL_FLOORS.slice(1)) {
      const price = healPriceOn(floor)
      expect(price, `floor ${floor}`).toBeGreaterThan(healPriceOn(floor - 1))
      expect(price, `floor ${floor}`).toBeGreaterThan(incomeOn(floor))
      expect(price, `floor ${floor}`).toBeLessThan((incomeOn(floor - 1) + incomeOn(floor)) * 0.85)
    }
  })

  it('is counted in whole pieces, even when shares add up just short of one', () => {
    expect(wholeOf(0.1 + 0.7 + 0.2)).toBe(1)
    expect(wholeOf(1.9)).toBe(1)
  })
})
