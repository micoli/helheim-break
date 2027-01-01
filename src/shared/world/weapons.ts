import { radians } from '../geometry/angle.ts'
import type { Attribute } from './attributes.ts'

export type ArrowLook = 'arrow' | 'rune'

interface ArrowRules {
  look: ArrowLook
  speed: number
  radius: number
  // Goes through whoever it hits.
  pierces: boolean
  // Closer than this, it only does a share of its damage and interrupts no one.
  near?: { within: number; damage: number }
}

export interface Blow {
  // When it lands, then when the next one may start.
  lands: number
  ends: number
  reach: number
  // Half of the arc, in radians.
  half: number
  damage: number
  push: number
  // Which enemies it interrupts: see the poise of each.
  weight: number
  // Speed of the step made forward until it lands.
  lunge: number
  // Sent straight ahead as far as the reach, instead of striking around.
  arrow?: ArrowRules
}

export interface Weapon {
  // The one its damage follows.
  attribute: Attribute
  // Whether its blows find their target all around, rather than ahead only.
  isRanged: boolean
  // The attack goes through them in turn, the last one being the strongest.
  blows: readonly Blow[]
}

export const WEAPON_NAMES = ['sword', 'axe', 'daggers', 'bow', 'rune-staff', 'spear'] as const
export type WeaponName = (typeof WEAPON_NAMES)[number]

const SHOT: ArrowRules = { look: 'arrow', speed: 22, radius: 0.15, pierces: false, near: { within: 3, damage: 0.7 } }

export const WEAPONS: Record<WeaponName, Weapon> = {
  // Quick, and seldom caught in the middle of a blow.
  sword: {
    attribute: 'strength',
    isRanged: false,
    blows: [
      { lands: 0.09, ends: 0.3, reach: 1.9, half: radians(70), damage: 12.5, push: 3.5, weight: 1, lunge: 7 },
      { lands: 0.09, ends: 0.3, reach: 1.9, half: radians(70), damage: 12.5, push: 3.5, weight: 1, lunge: 7 },
      { lands: 0.14, ends: 0.46, reach: 2.3, half: radians(95), damage: 22, push: 8, weight: 1, lunge: 9 },
    ],
  },
  // Slow, but it mows from afar, then breaks through what the sword does not stop.
  axe: {
    attribute: 'strength',
    isRanged: false,
    blows: [
      { lands: 0.25, ends: 0.6, reach: 2.2, half: radians(100), damage: 27.5, push: 5, weight: 1, lunge: 3 },
      { lands: 0.32, ends: 0.88, reach: 2.5, half: radians(40), damage: 39, push: 11, weight: 2, lunge: 4.5 },
    ],
  },
  // The quickest, against the enemy itself, where its last blow stops even brutes.
  daggers: {
    attribute: 'dexterity',
    isRanged: false,
    blows: [
      { lands: 0.06, ends: 0.19, reach: 1.9, half: radians(75), damage: 6, push: 3, weight: 1, lunge: 9 },
      { lands: 0.06, ends: 0.19, reach: 1.9, half: radians(75), damage: 6, push: 3, weight: 1, lunge: 9 },
      { lands: 0.1, ends: 0.32, reach: 2.1, half: radians(100), damage: 15, push: 10, weight: 2, lunge: 11 },
    ],
  },
  // From afar, one enemy at a time but for its last arrow, and weak against whoever comes close.
  bow: {
    attribute: 'dexterity',
    isRanged: true,
    blows: [
      { lands: 0.25, ends: 0.48, reach: 5, half: 0, damage: 17.5, push: 1, weight: 0, lunge: 0, arrow: SHOT },
      { lands: 0.25, ends: 0.48, reach: 5, half: 0, damage: 17.5, push: 1, weight: 0, lunge: 0, arrow: SHOT },
      { lands: 0.3, ends: 0.7, reach: 5, half: 0, damage: 40.5, push: 6, weight: 1, lunge: 0, arrow: { ...SHOT, pierces: true } },
    ],
  },
  // Two wide sweeps, then a rune sent through whoever is in line.
  'rune-staff': {
    attribute: 'magic',
    isRanged: false,
    blows: [
      { lands: 0.15, ends: 0.42, reach: 2.4, half: radians(75), damage: 12.5, push: 4, weight: 1, lunge: 4 },
      { lands: 0.15, ends: 0.42, reach: 2.4, half: radians(75), damage: 12.5, push: 4, weight: 1, lunge: 4 },
      {
        lands: 0.22,
        ends: 0.58,
        reach: 6,
        half: 0,
        damage: 17,
        push: 8,
        weight: 1,
        lunge: 0,
        arrow: { look: 'rune', speed: 14, radius: 0.45, pierces: true },
      },
    ],
  },
  // From further than any other blade, but only straight ahead; its last thrust stops even brutes.
  spear: {
    attribute: 'dexterity',
    isRanged: false,
    blows: [
      { lands: 0.13, ends: 0.38, reach: 3, half: radians(24), damage: 12.5, push: 4, weight: 1, lunge: 4 },
      { lands: 0.13, ends: 0.38, reach: 3, half: radians(24), damage: 12.5, push: 4, weight: 1, lunge: 4 },
      { lands: 0.2, ends: 0.58, reach: 3.5, half: radians(20), damage: 25, push: 9, weight: 2, lunge: 8 },
    ],
  },
}

export const isLastBlow = (weapon: WeaponName, blow: number): boolean => blow === WEAPONS[weapon].blows.length - 1
