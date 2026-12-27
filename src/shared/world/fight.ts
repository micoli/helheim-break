import { type Chance, oneOf } from '../random.ts'
import type { EnemyKind, RoomKind } from '../room/schema.ts'
import { type BossName, bossOn, stretchOf } from './bosses.ts'
import { type CommonKind, ENEMIES } from './rules.ts'

export const FLOORS = 100
// The first floor held by a boss, which its figures are set for.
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

// What each floor adds, from the one given on. Heroes gain health more slowly than they learn to strike.
type Growth = readonly { from: number; rate: number }[]
const GROWTH: Record<'health' | 'damage', Growth> = {
  health: [
    { from: 1, rate: 0.08 },
    { from: 50, rate: 0.14 },
  ],
  damage: [
    { from: 1, rate: 0.53 },
    { from: 10, rate: 0.28 },
  ],
}
// What the equipment gathered on the way makes of its figures in the rules.
export const BOSS = { health: 1.7, damage: 2 }
const BUDGET = { first: 26, most: 60, until: 30 }
const MOST_RUSHERS = 8

type Role = 'rusher' | 'shooter' | 'brute'

interface Novelty {
  kind: CommonKind
  // Whose places it takes in a wave, and the most of them it takes.
  role: Role
  most: number
}

// What each stretch brings, from the second to the last.
export const NOVELTIES: readonly Novelty[] = [
  { kind: 'shield-bearer', role: 'rusher', most: 3 },
  { kind: 'venom-rusher', role: 'rusher', most: 4 },
  { kind: 'bomber', role: 'shooter', most: 2 },
  { kind: 'gale-shooter', role: 'shooter', most: 3 },
  { kind: 'summoner', role: 'shooter', most: 1 },
  { kind: 'iron-brute', role: 'brute', most: 2 },
  { kind: 'wraith', role: 'rusher', most: 3 },
  { kind: 'frost-rusher', role: 'rusher', most: 4 },
  { kind: 'hall-brute', role: 'brute', most: 2 },
]

interface Mix {
  from: number
  // The most of a kind in a wave.
  shooters: number
  brutes: number
  // How the budget is shared among the waves.
  splits: readonly (readonly number[])[]
}

// More waves rather than larger ones, so that a fight lasts without a crowd.
const FOUR_WAVES = [
  [0.19, 0.23, 0.27, 0.31],
  [0.19, 0.27, 0.23, 0.31],
]
const FIVE_WAVES = [
  [0.14, 0.18, 0.21, 0.25, 0.22],
  [0.14, 0.21, 0.18, 0.22, 0.25],
]

const MIXES: readonly Mix[] = [
  { from: 30, shooters: 6, brutes: 4, splits: FIVE_WAVES },
  { from: 20, shooters: 5, brutes: 3, splits: FIVE_WAVES },
  { from: 10, shooters: 4, brutes: 3, splits: FIVE_WAVES },
  { from: 8, shooters: 4, brutes: 2, splits: FIVE_WAVES },
  { from: 6, shooters: 4, brutes: 2, splits: FOUR_WAVES },
  { from: 4, shooters: 3, brutes: 1, splits: FOUR_WAVES },
  { from: 1, shooters: 2, brutes: 0, splits: FOUR_WAVES },
]

const grown = (floor: number, growth: Growth): number =>
  growth.reduce((sum, { from, rate }, i) => sum + Math.max(0, Math.min(floor, growth[i + 1]?.from ?? Infinity) - from) * rate, 1)

export const budgetOf = (floor: number): number => {
  const share = Math.min(1, (floor - 1) / (BUDGET.until - 1))
  return BUDGET.first + (BUDGET.most - BUDGET.first) * share
}

const BASE: readonly Novelty[] = (['rusher', 'shooter', 'brute'] as const).map((role) => ({ kind: role, role, most: Infinity }))

// The novelty of the stretch, and one from an earlier stretch.
const metOn = (chance: Chance, floor: number): readonly Novelty[] => {
  const stretch = stretchOf(floor)
  if (stretch < 2) return BASE
  const own = NOVELTIES[stretch - 2]!
  const earlier = NOVELTIES.slice(0, stretch - 2)
  return [...BASE, own, ...(earlier.length ? [oneOf(chance, earlier)] : [])]
}

const wavesOf = (chance: Chance, floor: number): Wave[] => {
  const { shooters, brutes, splits } = MIXES.find(({ from }) => floor >= from)!
  const met = metOn(chance, floor)
  return oneOf(chance, splits).map((share, i) => {
    const wave: Wave = {}
    const places = { rusher: MOST_RUSHERS, shooter: shooters, brute: i === 0 ? Math.min(1, brutes) : brutes }
    for (let left = Math.round(budgetOf(floor) * share); left > 0; ) {
      const fitting = met.filter(({ kind, role, most }) => ENEMIES[kind].cost <= left && places[role] > 0 && (wave[kind] ?? 0) < most)
      if (!fitting.length) break
      const { kind, role } = oneOf(chance, fitting)
      wave[kind] = (wave[kind] ?? 0) + 1
      places[role]--
      left -= ENEMIES[kind].cost
    }
    return wave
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
    health: (BOSS.health * health) / grown(BOSS_FLOOR, GROWTH.health),
    damage: (BOSS.damage * damage) / grown(BOSS_FLOOR, GROWTH.damage),
  }
}
