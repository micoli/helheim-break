import { type Chance, oneOf } from '../random.ts'
import type { EnemyKind, RoomKind } from '../room/schema.ts'
import { type BossName, bossOn } from './bosses.ts'

export const FLOORS = 100
// Where the figures of the boss in the rules are its own.
export const BOSS_FLOOR = 10

export type Wave = Partial<Record<EnemyKind, number>>

export interface Fight {
  floor: number
  waves: Wave[]
  // Who holds the stretch.
  boss: BossName
  // What the figures of the enemies are multiplied by.
  health: number
  damage: number
}

const GROWTH = { health: 0.04, damage: 0.03 }
const COSTS = { rusher: 1, shooter: 2, brute: 3 }
const BUDGET = { first: 20, most: 60, until: 30 }
const MOST_RUSHERS = 8

interface Mix {
  from: number
  // The most of a kind in a wave.
  shooters: number
  brutes: number
  // How the budget is shared among the waves.
  splits: readonly (readonly number[])[]
}

const THREE_WAVES = [
  [0.25, 0.35, 0.4],
  [0.25, 0.3, 0.45],
]
const FOUR_WAVES = [0.2, 0.27, 0.31, 0.22]

const MIXES: readonly Mix[] = [
  { from: 30, shooters: 6, brutes: 4, splits: [FOUR_WAVES] },
  { from: 20, shooters: 5, brutes: 3, splits: [FOUR_WAVES] },
  { from: 8, shooters: 4, brutes: 2, splits: [...THREE_WAVES, FOUR_WAVES] },
  { from: 4, shooters: 3, brutes: 1, splits: THREE_WAVES },
  { from: 1, shooters: 2, brutes: 0, splits: THREE_WAVES },
]

const grown = (floor: number, rate: number) => 1 + (floor - 1) * rate

const budgetOf = (floor: number): number => {
  const share = Math.min(1, (floor - 1) / (BUDGET.until - 1))
  return BUDGET.first + (BUDGET.most - BUDGET.first) * share
}

const wavesOf = (chance: Chance, floor: number): Wave[] => {
  const { shooters, brutes, splits } = MIXES.find(({ from }) => floor >= from)!
  return oneOf(chance, splits).map((share, i) => {
    const wave = { rusher: 0, shooter: 0, brute: 0 }
    const most = { rusher: MOST_RUSHERS, shooter: shooters, brute: i === 0 ? Math.min(1, brutes) : brutes }
    for (let left = Math.round(budgetOf(floor) * share); left > 0; ) {
      const kinds = (['rusher', 'shooter', 'brute'] as const).filter((kind) => COSTS[kind] <= left && wave[kind] < most[kind])
      if (!kinds.length) break
      const kind = oneOf(chance, kinds)
      wave[kind]++
      left -= COSTS[kind]
    }
    return Object.fromEntries(Object.entries(wave).filter(([, count]) => count > 0))
  })
}

export const fightOf = (chance: Chance, floor: number, kind: RoomKind): Fight => {
  const [health, damage] = [grown(floor, GROWTH.health), grown(floor, GROWTH.damage)]
  const boss = bossOn(floor)
  if (kind === 'fight') return { floor, waves: wavesOf(chance, floor), boss, health, damage }
  return {
    floor,
    waves: [{ boss: 1 }],
    boss,
    health: health / grown(BOSS_FLOOR, GROWTH.health),
    damage: damage / grown(BOSS_FLOOR, GROWTH.damage),
  }
}
