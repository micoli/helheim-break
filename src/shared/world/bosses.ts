import { ENEMIES, type EnemyRules, type MoveName } from './rules.ts'
import type { Enemy, Foe } from './state.ts'

// From the first stretch to the last.
export const BOSS_NAMES = [
  'garm',
  'modgud',
  'nidhogg',
  'hrym',
  'hraesvelg',
  'garm-unbound',
  'modgud-doubled',
  'nidhogg-gorged',
  'hrym-rimed',
  'hel',
] as const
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

const HEAVY = { pushed: 0, poise: Infinity }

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
  modgud: {
    ...HEAVY,
    health: 2200,
    radius: 0.7,
    reach: 3.8,
    calm: { speed: 2.6, near: [['sweep'], ['thrust'], ['toll']], far: [['lunge'], ['toll'], ['lunge']] },
    enraged: {
      speed: 3.6,
      near: [['sweep', 'thrust'], ['thrust', 'toll'], ['toll', 'sweep'], ['muster']],
      far: [['lunge', 'sweep'], ['lunge', 'lunge'], ['muster']],
    },
    opening: ['muster'],
  },
  nidhogg: {
    ...HEAVY,
    health: 2200,
    radius: 0.95,
    reach: 3.6,
    calm: { speed: 2.4, near: [['jaws'], ['jaws'], ['tail-sweep'], ['spit']], far: [['dive'], ['spit']] },
    enraged: {
      speed: 3.4,
      near: [['jaws', 'tail-sweep'], ['tail-sweep', 'jaws'], ['spit', 'jaws'], ['dive']],
      far: [
        ['dive', 'tail-sweep'],
        ['spit', 'dive'],
        ['spit', 'spit'],
      ],
    },
    opening: ['dive', 'tail-sweep'],
  },
  hrym: {
    ...HEAVY,
    health: 2800,
    radius: 0.9,
    reach: 3.6,
    calm: { speed: 2.2, near: [['smash'], ['smash'], ['anchor']], far: [['anchor'], ['haul', 'smash'], ['storm']] },
    enraged: {
      speed: 3,
      near: [['smash', 'anchor'], ['haul', 'smash'], ['storm']],
      far: [
        ['haul', 'smash'],
        ['anchor', 'anchor'],
        ['storm', 'anchor'],
      ],
    },
    opening: ['storm'],
  },
  hraesvelg: {
    ...HEAVY,
    health: 3950,
    radius: 0.95,
    reach: 3.6,
    calm: { speed: 2.6, near: [['screech'], ['gust'], ['talon-dive']], far: [['talon-dive'], ['feathers'], ['gust']] },
    enraged: {
      speed: 3.6,
      near: [
        ['screech', 'talon-dive'],
        ['gust', 'feathers'],
        ['talon-dive', 'screech'],
      ],
      far: [
        ['talon-dive', 'talon-dive'],
        ['gust', 'talon-dive'],
        ['feathers', 'gust'],
      ],
    },
    opening: ['gust', 'feathers'],
  },
  'garm-unbound': {
    ...HEAVY,
    health: 3500,
    radius: 0.95,
    reach: 3.4,
    calm: { speed: 3.4, near: [['bite'], ['fire-whirl'], ['leap', 'bite']], far: [['leap'], ['rush'], ['rush', 'leap']] },
    enraged: {
      speed: 4.3,
      near: [['bite', 'fire-whirl'], ['fire-whirl', 'bite'], ['rush', 'leap'], ['embers']],
      far: [['leap', 'leap', 'leap'], ['rush', 'fire-whirl'], ['embers']],
    },
    opening: ['embers'],
  },
  'modgud-doubled': {
    ...HEAVY,
    health: 3900,
    radius: 0.7,
    reach: 3.8,
    calm: {
      speed: 3,
      near: [['echoing-sweep'], ['thrust', 'thrust'], ['toll']],
      far: [['twin-lunge', 'twin-lunge'], ['ghost-step'], ['split']],
    },
    enraged: {
      speed: 3.8,
      near: [['echoing-sweep', 'thrust'], ['ghost-step', 'echoing-sweep'], ['toll', 'thrust'], ['split']],
      far: [
        ['twin-lunge', 'twin-lunge'],
        ['ghost-step', 'toll'],
        ['split', 'twin-lunge'],
      ],
    },
    opening: ['split', 'ghost-step'],
  },
  'nidhogg-gorged': {
    ...HEAVY,
    health: 4100,
    radius: 1,
    reach: 3.6,
    calm: { speed: 2.2, near: [['jaws', 'jaws'], ['tail-sweep'], ['belly-crash']], far: [['dive'], ['belly-crash'], ['venom-rain']] },
    enraged: {
      speed: 3,
      near: [['jaws', 'jaws', 'tail-sweep'], ['belly-crash', 'tail-sweep'], ['venom-rain']],
      far: [
        ['dive', 'jaws'],
        ['belly-crash', 'belly-crash'],
        ['venom-rain', 'dive'],
      ],
    },
    opening: ['venom-rain', 'belly-crash'],
  },
  'hrym-rimed': {
    ...HEAVY,
    health: 4500,
    radius: 0.9,
    reach: 3.6,
    calm: {
      speed: 2.4,
      near: [['ice-stomp'], ['anchor-whirl'], ['frost-wave']],
      far: [['frost-wave'], ['haul', 'ice-stomp'], ['ice-rain']],
    },
    enraged: {
      speed: 3.4,
      near: [
        ['ice-stomp', 'anchor-whirl'],
        ['anchor-whirl', 'ice-stomp'],
        ['frost-wave', 'frost-wave'],
      ],
      far: [
        ['frost-wave', 'frost-wave'],
        ['haul', 'ice-stomp'],
        ['ice-rain', 'frost-wave'],
      ],
    },
    opening: ['ice-rain', 'ice-stomp'],
  },
  hel: {
    ...HEAVY,
    health: 4600,
    radius: 0.7,
    reach: 3.5,
    calm: {
      speed: 2.8,
      near: [['famine-cut'], ['famine-cut', 'drain-life'], ['banish']],
      far: [['drain-life'], ['banish'], ['grave-rain']],
    },
    enraged: {
      speed: 3.6,
      near: [['famine-cut', 'famine-cut'], ['banish', 'famine-cut'], ['grave-rain'], ['raise-dead']],
      far: [['banish', 'drain-life'], ['drain-life', 'banish'], ['grave-rain', 'banish'], ['raise-dead']],
    },
    opening: ['raise-dead', 'grave-rain'],
  },
}

// How many floors a boss holds.
export const STRETCH = 10

export const stretchOf = (floor: number): number => Math.ceil(floor / STRETCH)

export const bossOn = (floor: number): BossName => BOSS_NAMES[stretchOf(floor) - 1]!

export const temperOf = ({ boss, enraged }: Enemy): Temper => BOSSES[boss!][enraged ? 'enraged' : 'calm']

export const foeOf = ({ kind, boss }: Pick<Enemy, 'kind' | 'boss'>): Foe => (kind === 'boss' ? boss! : kind)

export const traitsOf = ({ kind, boss }: Pick<Enemy, 'kind' | 'boss'>): EnemyRules => (kind === 'boss' ? BOSSES[boss!] : ENEMIES[kind])

export const speedOf = (enemy: Enemy): number => (enemy.kind === 'boss' ? temperOf(enemy).speed : ENEMIES[enemy.kind].speed)
