import type { Attribute } from './attributes.ts'

const degrees = (value: number) => (value * Math.PI) / 180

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
}

export interface Weapon {
  // The one its damage follows.
  attribute: Attribute
  // The attack goes through them in turn, the last one being the strongest.
  blows: readonly Blow[]
}

export const WEAPON_NAMES = ['sword', 'axe'] as const
export type WeaponName = (typeof WEAPON_NAMES)[number]

export const WEAPONS: Record<WeaponName, Weapon> = {
  // Quick, and seldom caught in the middle of a blow.
  sword: {
    attribute: 'strength',
    blows: [
      { lands: 0.09, ends: 0.3, reach: 1.9, half: degrees(70), damage: 11, push: 3.5, weight: 1, lunge: 7 },
      { lands: 0.09, ends: 0.3, reach: 1.9, half: degrees(70), damage: 11, push: 3.5, weight: 1, lunge: 7 },
      { lands: 0.14, ends: 0.46, reach: 2.3, half: degrees(95), damage: 20, push: 8, weight: 1, lunge: 9 },
    ],
  },
  // Slow, but it mows from afar, then breaks through what the sword does not stop.
  axe: {
    attribute: 'strength',
    blows: [
      { lands: 0.28, ends: 0.68, reach: 2.4, half: degrees(100), damage: 24, push: 5, weight: 1, lunge: 3 },
      { lands: 0.36, ends: 1, reach: 2.8, half: degrees(40), damage: 34, push: 11, weight: 2, lunge: 4.5 },
    ],
  },
}

export const isLastBlow = (weapon: WeaponName, blow: number): boolean => blow === WEAPONS[weapon].blows.length - 1
