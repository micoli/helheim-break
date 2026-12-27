import type { EnemyKind } from '../room/schema.ts'
import type { WeaponName } from './weapons.ts'

const DROPS: Record<EnemyKind, number> = { rusher: 0.25, shooter: 0.5, brute: 0.75, boss: 60 }

// What it is on the first floor, and what each floor adds to it, as a share of that.
const FIGURES = {
  drop: { first: DROPS, growth: 0.03 },
  reward: { first: 12, growth: 0.08 },
  heal: { first: 100, growth: 0.085 },
}

export const STARTING_HACKSILVER = 100

// The axe is worth more, since it alone interrupts a brute, and so is what strikes from afar.
export const WEAPON_PRICES: Record<WeaponName, number> = { sword: 45, axe: 60, daggers: 45, bow: 60, 'rune-staff': 55 }

const on = (floor: number, first: number, growth: number): number => first * (1 + (floor - 1) * growth)

// Weighed rather than counted: small enemies give less than one, which adds up over a room.
export const dropOf = (kind: EnemyKind, floor: number): number => on(floor, FIGURES.drop.first[kind], FIGURES.drop.growth)

export const rewardOn = (floor: number): number => Math.round(on(floor, FIGURES.reward.first, FIGURES.reward.growth))

export const healPriceOn = (floor: number): number => Math.round(on(floor, FIGURES.heal.first, FIGURES.heal.growth))

// Only whole pieces are shown and kept. Adding up shares may fall just short of one.
export const wholeOf = (hacksilver: number): number => Math.floor(hacksilver + 1e-6)
