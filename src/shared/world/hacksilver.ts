import type { EnemyKind } from '../room/schema.ts'
import type { Piece, Slot, WornSlot } from './equipment.ts'
import { ENEMIES } from './rules.ts'
import type { WeaponName } from './weapons.ts'

const DROP = { perCost: 0.25, boss: 60 }

// What it is on the first floor, and what each floor adds to it, as a share of that.
const FIGURES = {
  drop: { growth: 0.03 },
  reward: { first: 12, growth: 0.08 },
  heal: { first: 100, growth: 0.085 },
  redraw: { first: 8, growth: 0.085 },
}

export const STARTING_HACKSILVER = 100

// The axe is worth more, since it alone interrupts a brute, and so is what strikes from afar.
export const WEAPON_PRICES: Record<WeaponName, number> = { sword: 45, axe: 60, daggers: 45, bow: 60, 'rune-staff': 55, spear: 55 }

// Of a piece of the first level without any effect.
export const SIMPLE_PRICES: Record<WornSlot, number> = { armour: 30, boots: 25, amulet: 25 }

// A share of the price of the first level, then what each effect multiplies it by.
const LEVEL_GROWTH = 0.3
const RARITY = [1, 1.35, 1.8] as const
// Of the price of the piece as it becomes.
const UPGRADE_SHARE = 0.6
const RESALE_SHARE = 0.5

const on = (floor: number, first: number, growth: number): number => first * (1 + (floor - 1) * growth)

// Weighed rather than counted: small enemies give less than one, which adds up over a room.
export const dropOf = (kind: EnemyKind, floor: number): number =>
  on(floor, kind === 'boss' ? DROP.boss : ENEMIES[kind].cost * DROP.perCost, FIGURES.drop.growth)

export const rewardOn = (floor: number): number => Math.round(on(floor, FIGURES.reward.first, FIGURES.reward.growth))

export const healPriceOn = (floor: number): number => Math.round(on(floor, FIGURES.heal.first, FIGURES.heal.growth))

export const priceOf = (slot: Slot, weapon: WeaponName, { level, effects }: Piece): number => {
  const simple = slot === 'weapon' ? WEAPON_PRICES[weapon] : SIMPLE_PRICES[slot]
  return Math.round(simple * (1 + (level - 1) * LEVEL_GROWTH) * RARITY[effects.length]!)
}

export const resaleOf = (price: number): number => Math.floor(price * RESALE_SHARE)

export const upgradePriceOf = (slot: Slot, weapon: WeaponName, piece: Piece): number =>
  Math.round(priceOf(slot, weapon, { ...piece, level: piece.level + 1 }) * UPGRADE_SHARE)

// Doubles each time within a halt.
export const redrawPriceOn = (floor: number, redraws: number): number =>
  Math.round(on(floor, FIGURES.redraw.first, FIGURES.redraw.growth)) * 2 ** redraws

// Only whole pieces are shown and kept. Adding up shares may fall just short of one.
export const wholeOf = (hacksilver: number): number => Math.floor(hacksilver + 1e-6)
