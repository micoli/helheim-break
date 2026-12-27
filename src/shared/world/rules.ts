import { radians } from '../geometry/angle.ts'
import type { EnemyKind } from '../room/schema.ts'

export const STEP = 1 / 60

export type CommonKind = Exclude<EnemyKind, 'boss'>

export const HERO = {
  radius: 0.35,
  health: 100,
  speed: 5.4,
  // How long nothing hurts them after a blow.
  graceSeconds: 0.6,
  // How long an order given too early is remembered.
  bufferSeconds: 0.22,
  comboSeconds: 0.5,
}

export const DASH = { seconds: 0.18, speed: 19, recharge: 0.75, damage: 18, reach: 0.9 }

export const AIM = { reach: 5, half: radians(75), nearby: 2.8 }

export type Shape =
  | { kind: 'arc'; reach: number; half: number }
  | { kind: 'line'; length: number; width: number }
  | { kind: 'circle'; radius: number }
  // Nothing happens to whoever stands inside.
  | { kind: 'ring'; inner: number; outer: number }

export interface Move {
  shape: Shape
  // How long it is announced before it lands.
  warning: number
  // How long it goes on: a charge, or nothing for a blow.
  lasts: number
  recovery: number
  cooldown: number
  damage: number
  // The enemy runs along the line.
  charge?: number
  // It lands where its target was, no further than this: the enemy jumps there, vanishes to come back there, or throws something.
  leap?: number
  blink?: number
  lob?: number
  // It fires instead of striking.
  shotSpeed?: number
  summons?: { kind: CommonKind; count: number }
  // How hard whoever is hit is thrown back, or drawn closer below zero.
  pushes?: number
  // How long whoever is hit walks slowly.
  chills?: number
  // The share of its own health the enemy gets back from a hit.
  drains?: number
  // How long the place it lands on goes on hurting.
  leaves?: number
  // It lands a second time at the same place, this long after the first.
  echoes?: number
  // What comes down around the target, one of them right on it.
  rains?: { shape: Shape; count: number; spread: number; fuse: number; leaves?: number; chills?: number }
}

export const MOVES = {
  slash: { shape: { kind: 'arc', reach: 1.5, half: radians(50) }, warning: 0.5, lasts: 0.1, recovery: 0.5, cooldown: 0.9, damage: 8 },
  shot: {
    shape: { kind: 'line', length: 9, width: 0.3 },
    warning: 0.75,
    lasts: 0.05,
    recovery: 0.4,
    cooldown: 1.7,
    damage: 8,
    shotSpeed: 10,
  },
  charge: {
    shape: { kind: 'line', length: 8, width: 1.2 },
    warning: 0.85,
    lasts: 0.62,
    recovery: 0.8,
    cooldown: 2,
    damage: 18,
    charge: 13,
  },
  bite: { shape: { kind: 'arc', reach: 3, half: radians(40) }, warning: 0.7, lasts: 0.12, recovery: 0.55, cooldown: 0.7, damage: 16 },
  whirl: { shape: { kind: 'ring', inner: 2.4, outer: 4.6 }, warning: 0.95, lasts: 0.12, recovery: 0.7, cooldown: 0.9, damage: 17 },
  leap: { shape: { kind: 'circle', radius: 2.1 }, warning: 1.05, lasts: 0.12, recovery: 0.7, cooldown: 0.9, damage: 17, leap: 9 },
  rush: { shape: { kind: 'line', length: 10, width: 1.9 }, warning: 0.85, lasts: 0.67, recovery: 0.8, cooldown: 1, damage: 17, charge: 15 },
  howl: {
    shape: { kind: 'circle', radius: 3.2 },
    warning: 1.1,
    lasts: 0.12,
    recovery: 0.9,
    cooldown: 1,
    damage: 10,
    summons: { kind: 'rusher', count: 3 },
  },

  bash: {
    shape: { kind: 'arc', reach: 1.7, half: radians(45) },
    warning: 0.65,
    lasts: 0.1,
    recovery: 0.9,
    cooldown: 1.1,
    damage: 10,
    pushes: 9,
  },
  'venom-claw': {
    shape: { kind: 'arc', reach: 1.5, half: radians(50) },
    warning: 0.5,
    lasts: 0.1,
    recovery: 0.5,
    cooldown: 0.9,
    damage: 8,
  },
  bomb: { shape: { kind: 'circle', radius: 1.7 }, warning: 1.25, lasts: 0.12, recovery: 0.5, cooldown: 2, damage: 13, lob: 8.5 },
  'gale-shot': {
    shape: { kind: 'line', length: 9, width: 0.3 },
    warning: 0.75,
    lasts: 0.05,
    recovery: 0.4,
    cooldown: 1.7,
    damage: 7,
    shotSpeed: 12,
    pushes: 11,
  },
  curse: {
    shape: { kind: 'line', length: 9, width: 0.3 },
    warning: 0.85,
    lasts: 0.05,
    recovery: 0.5,
    cooldown: 2.2,
    damage: 9,
    shotSpeed: 8,
  },
  raise: {
    shape: { kind: 'circle', radius: 1.2 },
    warning: 1.4,
    lasts: 0.12,
    recovery: 0.8,
    cooldown: 3,
    damage: 6,
    summons: { kind: 'rusher', count: 2 },
  },
  hammer: { shape: { kind: 'circle', radius: 2.3 }, warning: 1, lasts: 0.12, recovery: 0.9, cooldown: 1.5, damage: 18 },
  cleave: { shape: { kind: 'arc', reach: 2.7, half: radians(60) }, warning: 0.8, lasts: 0.12, recovery: 0.7, cooldown: 1.3, damage: 17 },
  blink: { shape: { kind: 'circle', radius: 1.5 }, warning: 1, lasts: 0.12, recovery: 1, cooldown: 1.8, damage: 11, blink: 8 },
  slide: {
    shape: { kind: 'line', length: 5, width: 0.9 },
    warning: 0.65,
    lasts: 0.42,
    recovery: 0.6,
    cooldown: 1.5,
    damage: 9,
    charge: 11,
    chills: 1.5,
  },

  thrust: { shape: { kind: 'line', length: 5.5, width: 1.2 }, warning: 0.75, lasts: 0.12, recovery: 0.6, cooldown: 0.8, damage: 16 },
  lunge: {
    shape: { kind: 'line', length: 8, width: 1.5 },
    warning: 0.8,
    lasts: 0.55,
    recovery: 0.75,
    cooldown: 0.9,
    damage: 17,
    charge: 14,
  },
  sweep: { shape: { kind: 'arc', reach: 3.8, half: radians(80) }, warning: 0.85, lasts: 0.12, recovery: 0.65, cooldown: 0.8, damage: 16 },
  toll: { shape: { kind: 'ring', inner: 2.6, outer: 5.6 }, warning: 1.05, lasts: 0.12, recovery: 0.8, cooldown: 1, damage: 16 },
  muster: {
    shape: { kind: 'circle', radius: 2.4 },
    warning: 1.1,
    lasts: 0.12,
    recovery: 0.9,
    cooldown: 1,
    damage: 10,
    summons: { kind: 'rusher', count: 3 },
  },

  jaws: { shape: { kind: 'arc', reach: 3.4, half: radians(40) }, warning: 0.7, lasts: 0.12, recovery: 0.6, cooldown: 0.8, damage: 17 },
  dive: { shape: { kind: 'circle', radius: 2.4 }, warning: 1.25, lasts: 0.12, recovery: 0.9, cooldown: 0.9, damage: 17, blink: 11 },
  spit: {
    shape: { kind: 'circle', radius: 1.8 },
    warning: 1.05,
    lasts: 0.12,
    recovery: 0.6,
    cooldown: 0.8,
    damage: 14,
    lob: 10,
    leaves: 4,
  },
  'tail-sweep': { shape: { kind: 'ring', inner: 2, outer: 4.8 }, warning: 0.95, lasts: 0.12, recovery: 0.8, cooldown: 0.9, damage: 17 },

  smash: { shape: { kind: 'circle', radius: 3.1 }, warning: 1.05, lasts: 0.12, recovery: 0.9, cooldown: 0.9, damage: 19 },
  anchor: { shape: { kind: 'line', length: 10, width: 1.5 }, warning: 0.9, lasts: 0.12, recovery: 0.7, cooldown: 0.8, damage: 16 },
  haul: {
    shape: { kind: 'arc', reach: 8, half: radians(28) },
    warning: 0.9,
    lasts: 0.12,
    recovery: 0.5,
    cooldown: 0.6,
    damage: 6,
    pushes: -20,
  },
  storm: {
    shape: { kind: 'circle', radius: 1.6 },
    warning: 0.9,
    lasts: 0.12,
    recovery: 1,
    cooldown: 1,
    damage: 13,
    rains: { shape: { kind: 'circle', radius: 1.7 }, count: 5, spread: 5, fuse: 1.15 },
  },

  gust: {
    shape: { kind: 'arc', reach: 9, half: radians(38) },
    warning: 0.95,
    lasts: 0.12,
    recovery: 0.6,
    cooldown: 0.7,
    damage: 7,
    pushes: 24,
  },
  'talon-dive': { shape: { kind: 'circle', radius: 2.3 }, warning: 1.1, lasts: 0.12, recovery: 0.8, cooldown: 0.9, damage: 18, leap: 11 },
  feathers: {
    shape: { kind: 'circle', radius: 1.6 },
    warning: 0.9,
    lasts: 0.12,
    recovery: 1,
    cooldown: 1,
    damage: 13,
    rains: { shape: { kind: 'circle', radius: 1.3 }, count: 7, spread: 5, fuse: 1.1 },
  },
  screech: { shape: { kind: 'circle', radius: 3.3 }, warning: 0.95, lasts: 0.12, recovery: 0.8, cooldown: 0.9, damage: 14, pushes: 12 },

  'fire-whirl': {
    shape: { kind: 'ring', inner: 2.2, outer: 4.8 },
    warning: 0.95,
    lasts: 0.12,
    recovery: 0.8,
    cooldown: 0.9,
    damage: 17,
    leaves: 2.5,
  },
  embers: {
    shape: { kind: 'circle', radius: 3.2 },
    warning: 1.1,
    lasts: 0.12,
    recovery: 0.9,
    cooldown: 1,
    damage: 13,
    summons: { kind: 'rusher', count: 2 },
    rains: { shape: { kind: 'circle', radius: 1.4 }, count: 4, spread: 5, fuse: 1.15, leaves: 2.5 },
  },

  'twin-lunge': {
    shape: { kind: 'line', length: 8, width: 1.5 },
    warning: 0.8,
    lasts: 0.55,
    recovery: 0.75,
    cooldown: 0.9,
    damage: 17,
    charge: 14,
  },
  'echoing-sweep': {
    shape: { kind: 'arc', reach: 3.8, half: radians(80) },
    warning: 0.85,
    lasts: 0.12,
    recovery: 0.7,
    cooldown: 0.8,
    damage: 16,
    echoes: 0.9,
  },
  'ghost-step': { shape: { kind: 'circle', radius: 2.1 }, warning: 1, lasts: 0.12, recovery: 0.6, cooldown: 0.8, damage: 15, blink: 9 },
  split: {
    shape: { kind: 'circle', radius: 2 },
    warning: 1,
    lasts: 0.12,
    recovery: 1,
    cooldown: 1,
    damage: 15,
    rains: { shape: { kind: 'line', length: 10, width: 1.3 }, count: 3, spread: 2.5, fuse: 1.1 },
  },

  'venom-rain': {
    shape: { kind: 'circle', radius: 1.8 },
    warning: 1,
    lasts: 0.12,
    recovery: 1,
    cooldown: 1,
    damage: 14,
    rains: { shape: { kind: 'circle', radius: 1.6 }, count: 5, spread: 5, fuse: 1.15, leaves: 3 },
  },
  'belly-crash': { shape: { kind: 'circle', radius: 2.8 }, warning: 1.15, lasts: 0.12, recovery: 1, cooldown: 1, damage: 19, leap: 8 },

  'frost-wave': {
    shape: { kind: 'line', length: 11, width: 2.4 },
    warning: 1,
    lasts: 0.12,
    recovery: 0.8,
    cooldown: 0.8,
    damage: 16,
    chills: 2,
  },
  'anchor-whirl': { shape: { kind: 'ring', inner: 1.9, outer: 5.2 }, warning: 1.05, lasts: 0.12, recovery: 0.9, cooldown: 0.9, damage: 18 },
  'ice-stomp': { shape: { kind: 'circle', radius: 3.1 }, warning: 1, lasts: 0.12, recovery: 0.8, cooldown: 0.9, damage: 17, chills: 1.5 },
  'ice-rain': {
    shape: { kind: 'circle', radius: 2.4 },
    warning: 1,
    lasts: 0.12,
    recovery: 1,
    cooldown: 1,
    damage: 14,
    rains: { shape: { kind: 'circle', radius: 1.6 }, count: 6, spread: 5, fuse: 1.15, chills: 1.5 },
  },

  'famine-cut': {
    shape: { kind: 'arc', reach: 3.5, half: radians(70) },
    warning: 0.75,
    lasts: 0.12,
    recovery: 0.55,
    cooldown: 0.7,
    damage: 17,
  },
  'raise-dead': {
    shape: { kind: 'circle', radius: 2.4 },
    warning: 1.3,
    lasts: 0.12,
    recovery: 0.9,
    cooldown: 1,
    damage: 10,
    summons: { kind: 'rusher', count: 4 },
  },
  'drain-life': {
    shape: { kind: 'line', length: 9, width: 1.8 },
    warning: 1,
    lasts: 0.12,
    recovery: 0.8,
    cooldown: 0.9,
    damage: 15,
    drains: 0.03,
  },
  'grave-rain': {
    shape: { kind: 'ring', inner: 2.4, outer: 5 },
    warning: 1.1,
    lasts: 0.12,
    recovery: 1,
    cooldown: 1,
    damage: 16,
    rains: { shape: { kind: 'circle', radius: 1.6 }, count: 6, spread: 5.5, fuse: 1.3 },
  },
  banish: { shape: { kind: 'circle', radius: 2.2 }, warning: 1.05, lasts: 0.12, recovery: 0.6, cooldown: 0.8, damage: 16, blink: 11 },

  // Left where a venomous rusher falls.
  'venom-pool': { shape: { kind: 'circle', radius: 1.3 }, warning: 0.9, lasts: 0, recovery: 0, cooldown: 0, damage: 7, leaves: 2.5 },
} satisfies Record<string, Move>
export type MoveName = keyof typeof MOVES

export const moveOf = (name: MoveName): Move => MOVES[name]

export interface EnemyRules {
  health: number
  radius: number
  // How much a push moves them.
  pushed: number
  // The least weight of a blow that interrupts them.
  poise: number
}

// How a common enemy behaves: it comes close by turns, stays far, walks straight ahead or appears out of nowhere.
export type Mind = 'rush' | 'shoot' | 'loom' | 'haunt'

export interface CommonRules extends EnemyRules {
  speed: number
  // Its share of the budget of a fight.
  cost: number
  mind: Mind
  near?: MoveName
  far?: MoveName
  // What it does first, no more than so many times.
  calls?: { move: MoveName; times: number }
  // While it walks, a blow from the front only does this share of its damage, and a strong one opens it.
  guard?: { half: number; share: number }
  // What it leaves behind.
  dies?: MoveName
}

// biome-ignore-start format: a table
export const ENEMIES: Record<CommonKind, CommonRules> = {
  rusher: { health: 30, speed: 3.7, radius: 0.35, pushed: 1, poise: 1, cost: 1, mind: 'rush', near: 'slash' },
  shooter: { health: 24, speed: 3, radius: 0.35, pushed: 1.1, poise: 1, cost: 2, mind: 'shoot', near: 'shot' },
  brute: { health: 95, speed: 2.2, radius: 0.55, pushed: 0.3, poise: 2, cost: 3, mind: 'loom', far: 'charge' },
  'shield-bearer': {
    health: 42,
    speed: 2.9,
    radius: 0.4,
    pushed: 0.5,
    poise: 2,
    cost: 2,
    mind: 'rush',
    near: 'bash',
    guard: { half: radians(65), share: 0.35 },
  },
  'venom-rusher': {
    health: 26,
    speed: 4.1,
    radius: 0.35,
    pushed: 1,
    poise: 1,
    cost: 1,
    mind: 'rush',
    near: 'venom-claw',
    dies: 'venom-pool',
  },
  bomber: { health: 30, speed: 2.8, radius: 0.4, pushed: 1, poise: 1, cost: 2, mind: 'shoot', near: 'bomb' },
  'gale-shooter': { health: 24, speed: 3.6, radius: 0.35, pushed: 1.2, poise: 1, cost: 2, mind: 'shoot', near: 'gale-shot' },
  summoner: {
    health: 42,
    speed: 2.6,
    radius: 0.35,
    pushed: 1,
    poise: 1,
    cost: 3,
    mind: 'shoot',
    near: 'curse',
    calls: { move: 'raise', times: 2 },
  },
  'iron-brute': { health: 115, speed: 1.9, radius: 0.55, pushed: 0.1, poise: 3, cost: 4, mind: 'loom', near: 'hammer', far: 'charge' },
  wraith: { health: 34, speed: 2.8, radius: 0.35, pushed: 0.8, poise: 1, cost: 2, mind: 'haunt', far: 'blink' },
  'frost-rusher': { health: 32, speed: 3.8, radius: 0.35, pushed: 1, poise: 1, cost: 1, mind: 'rush', near: 'slash', far: 'slide' },
  'hall-brute': { health: 105, speed: 2.4, radius: 0.55, pushed: 0.25, poise: 2, cost: 4, mind: 'loom', near: 'cleave', far: 'charge' },
}
// biome-ignore-end format: a table

export const APPEAR_SECONDS = 0.9
export const STAGGER_SECONDS = 0.32
export const STUNNED_SECONDS = 1.3
// How long a guard stays open after a strong blow.
export const OPENED_SECONDS = 1.1
// The share of a warning during which it still follows its target.
export const TRACKING = 0.55
export const RAGE = { below: 0.5, seconds: 1.4, haste: 0.78 }
// How many rushers may prepare a blow at the same time.
export const ATTACKERS = 3
export const SHOOTER_RANGE = { near: 4.5, far: 8.5 }
// How much slower a chilled hero walks.
export const CHILLED = 0.6
// What stays on the ground hurts less than what came down there.
export const LEFT_SHARE = 0.5
export const SHOT_RADIUS = 0.18
export const WAVE_PAUSE = 0.8
export const HEAL_SHARE = 0.2
export const ROOMS_PER_FLOOR = 5
export const HALT = { heal: 0.3, points: 2 }
export const DOOR_REACH = 0.9
