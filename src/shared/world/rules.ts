import type { EnemyKind } from '../room/schema.ts'
import type { Attribute } from './attributes.ts'

export const STEP = 1 / 60

const degrees = (value: number) => (value * Math.PI) / 180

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

// The attribute the damage of the attack follows.
export const ATTACK: { attribute: Attribute } = { attribute: 'strength' }

export interface Blow {
  // When it lands, then when the next one may start.
  lands: number
  ends: number
  reach: number
  // Half of the arc, in radians.
  half: number
  damage: number
  push: number
  // Speed of the step made forward until it lands.
  lunge: number
}

export const BLOWS: readonly Blow[] = [
  { lands: 0.09, ends: 0.3, reach: 1.9, half: degrees(70), damage: 11, push: 3.5, lunge: 7 },
  { lands: 0.09, ends: 0.3, reach: 1.9, half: degrees(70), damage: 11, push: 3.5, lunge: 7 },
  { lands: 0.14, ends: 0.46, reach: 2.3, half: degrees(95), damage: 20, push: 8, lunge: 9 },
]

export const SPECIAL = { lands: 0.16, ends: 0.42, radius: 2.8, damage: 28, push: 9, recharge: 6 }
export const DASH = { seconds: 0.18, speed: 19, recharge: 0.75, damage: 18, reach: 0.9 }

export const AIM = { reach: 5, half: degrees(75), nearby: 2.8 }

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
  // The enemy comes down where its target was, no further than this.
  leap?: number
  // It fires instead of striking.
  shotSpeed?: number
  summons?: number
}

export const MOVES = {
  slash: { shape: { kind: 'arc', reach: 1.5, half: degrees(50) }, warning: 0.5, lasts: 0.1, recovery: 0.5, cooldown: 0.9, damage: 8 },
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
  bite: { shape: { kind: 'arc', reach: 3, half: degrees(40) }, warning: 0.7, lasts: 0.12, recovery: 0.55, cooldown: 0.7, damage: 16 },
  whirl: { shape: { kind: 'ring', inner: 2.4, outer: 4.6 }, warning: 0.95, lasts: 0.12, recovery: 0.7, cooldown: 0.9, damage: 17 },
  leap: { shape: { kind: 'circle', radius: 2.1 }, warning: 1.05, lasts: 0.12, recovery: 0.7, cooldown: 0.9, damage: 17, leap: 9 },
  rush: { shape: { kind: 'line', length: 10, width: 1.9 }, warning: 0.85, lasts: 0.67, recovery: 0.8, cooldown: 1, damage: 17, charge: 15 },
  howl: { shape: { kind: 'circle', radius: 3.2 }, warning: 1.1, lasts: 0.12, recovery: 0.9, cooldown: 1, damage: 10, summons: 3 },
} satisfies Record<string, Move>
export type MoveName = keyof typeof MOVES

export const moveOf = (name: MoveName): Move => MOVES[name]

export interface EnemyRules {
  health: number
  radius: number
  // How much a push moves them.
  pushed: number
  // Whether a hit interrupts them.
  staggers: boolean
}

export const ENEMIES: Record<Exclude<EnemyKind, 'boss'>, EnemyRules & { speed: number }> = {
  rusher: { health: 30, speed: 3.7, radius: 0.35, pushed: 1, staggers: true },
  shooter: { health: 24, speed: 3, radius: 0.35, pushed: 1.1, staggers: true },
  brute: { health: 95, speed: 2.2, radius: 0.55, pushed: 0.3, staggers: false },
}

export const APPEAR_SECONDS = 0.9
export const STAGGER_SECONDS = 0.32
export const STUNNED_SECONDS = 1.3
// The share of a warning during which it still follows its target.
export const TRACKING = 0.55
export const RAGE = { below: 0.5, seconds: 1.4, haste: 0.78 }
// How many rushers may prepare a blow at the same time.
export const ATTACKERS = 3
export const SHOOTER_RANGE = { near: 4.5, far: 8.5 }
export const SHOT_RADIUS = 0.18
export const WAVE_PAUSE = 0.8
export const HEAL_SHARE = 0.4
export const HALT = { heal: 0.3, points: 2 }
export const DOOR_REACH = 0.9
