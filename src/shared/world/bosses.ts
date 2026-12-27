import { ENEMIES, type EnemyRules, type MoveName } from './rules.ts'
import type { Enemy, Foe } from './state.ts'

export const BOSS_NAMES = ['garm'] as const
export type BossName = (typeof BOSS_NAMES)[number]

// Moves made one after the other, without a rest in between.
type Chain = readonly MoveName[]

interface Temper {
  speed: number
  // What it chooses among, whether the hero is within reach or not.
  near: readonly Chain[]
  far: readonly Chain[]
}

interface BossRules extends EnemyRules {
  reach: number
  calm: Temper
  enraged: Temper
  // What it does as soon as it is enraged.
  opening: Chain
}

export const BOSSES: Record<BossName, BossRules> = {
  garm: {
    health: 2100,
    radius: 0.95,
    pushed: 0,
    poise: Infinity,
    reach: 3.4,
    calm: { speed: 2.7, near: [['bite'], ['bite'], ['whirl'], ['leap']], far: [['leap'], ['rush']] },
    enraged: {
      speed: 4.2,
      near: [['bite', 'whirl'], ['whirl', 'bite'], ['bite', 'leap'], ['rush', 'leap'], ['howl']],
      far: [['leap', 'leap', 'whirl'], ['rush', 'leap'], ['howl']],
    },
    opening: ['howl'],
  },
}

// How many floors a boss holds.
export const STRETCH = 10

export const stretchOf = (floor: number): number => Math.ceil(floor / STRETCH)

// Until every stretch has a boss of its own, the last one known holds those left.
export const bossOn = (floor: number): BossName => BOSS_NAMES[Math.min(stretchOf(floor), BOSS_NAMES.length) - 1]!

export const temperOf = ({ boss, enraged }: Enemy): Temper => BOSSES[boss!][enraged ? 'enraged' : 'calm']

export const foeOf = ({ kind, boss }: Pick<Enemy, 'kind' | 'boss'>): Foe => (kind === 'boss' ? boss! : kind)

export const traitsOf = ({ kind, boss }: Pick<Enemy, 'kind' | 'boss'>): EnemyRules => (kind === 'boss' ? BOSSES[boss!] : ENEMIES[kind])

export const speedOf = (enemy: Enemy): number => (enemy.kind === 'boss' ? temperOf(enemy).speed : ENEMIES[enemy.kind].speed)
