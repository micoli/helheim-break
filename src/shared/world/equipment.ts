import { type Chance, draw, oneOf, shuffled } from '../random.ts'
import type { EffectId } from './effects.ts'
import type { HeroSheet } from './state.ts'
import { openEffectsFor, type UnlockId, weaponsOf } from './unlocks.ts'
import type { WeaponName } from './weapons.ts'

export const WORN_SLOTS = ['armour', 'boots', 'amulet'] as const
export type WornSlot = (typeof WORN_SLOTS)[number]
export const SLOTS = ['weapon', ...WORN_SLOTS] as const
export type Slot = (typeof SLOTS)[number]

export interface Piece {
  // From 1: sets its figures.
  level: number
  // As many as its rarity says.
  effects: EffectId[]
}

// The kind of weapon is told apart, on the sheet of the hero.
export type Equipment = Record<WornSlot, Piece | null> & { weapon: Piece }

export type Offer = { slot: WornSlot; piece: Piece } | { slot: 'weapon'; weapon: WeaponName; piece: Piece }

export const RARITIES = ['simple', 'rare', 'epic'] as const
export type Rarity = (typeof RARITIES)[number]
export const MOST_EFFECTS = RARITIES.length - 1

export const rarityOf = ({ effects }: Piece): Rarity => RARITIES[effects.length]!

export const simplePiece = (level = 1): Piece => ({ level, effects: [] })

export const NO_EQUIPMENT: Equipment = { weapon: simplePiece(), armour: null, boots: null, amulet: null }

// What a level is worth. What must stay playable on the hundredth floor comes closer and closer to a limit.
const closer = (level: number, most: number, half: number): number => (most * level) / (level + half)

export const FIGURES_OF = {
  weapon: (level: number) => ({ damage: 1 + 0.05 * (level - 1) }),
  armour: (level: number) => ({ taken: 1 - closer(level, 0.5, 14) }),
  boots: (level: number) => ({
    speed: 1 + closer(level, 0.2, 8),
    dashRecharge: 1 - closer(level, 0.3, 8),
    dashDamage: 0.06 * level,
  }),
  amulet: (level: number) => ({ special: 1 + 0.06 * level, healing: 1 + closer(level, 1, 14) }),
}

export const OFFERS = 3
// At a gate, where all is bought at once: two for each slot.
export const WIDE_OFFERS = 2 * SLOTS.length
// The chances of each rarity on a floor, from the rarest.
const RARE = { epic: { first: 0.04, growth: 0.02, most: 0.3 }, rare: { first: 0.3, growth: 0.02, most: 0.5 } }
const AHEAD = 0.3

const chanceOn = (floor: number, { first, growth, most }: (typeof RARE)['epic']): number => Math.min(most, first + growth * (floor - 1))

export const levelOn = (floor: number): number => 1 + Math.floor(floor / 2)

const effectsOn = (chance: Chance, floor: number): number => {
  const drawn = draw(chance)
  const epic = chanceOn(floor, RARE.epic)
  if (drawn < epic) return 2
  return drawn < epic + chanceOn(floor, RARE.rare) ? 1 : 0
}

// A revival already used would be worth nothing.
const drawPiece = (chance: Chance, slot: Slot, floor: number, { revivesUsed, gifts }: HeroSheet, unlocks: readonly UnlockId[]): Piece => {
  const known = openEffectsFor(slot, unlocks).filter((id) => id !== 'revival' || revivesUsed <= gifts.revival)
  const level = levelOn(floor) + (draw(chance) < AHEAD ? 1 : 0)
  return { level, effects: shuffled(chance, known).slice(0, effectsOn(chance, floor)) }
}

// Pieces the class can use, for as many different slots unless the shop is wide.
export const drawOffers = (chance: Chance, floor: number, sheet: HeroSheet, unlocks: readonly UnlockId[] = [], isWide = false): Offer[] => {
  const slots = isWide ? SLOTS.flatMap((slot) => [slot, slot]) : shuffled(chance, SLOTS).slice(0, OFFERS)
  return slots.map((slot) => {
    const piece = drawPiece(chance, slot, floor, sheet, unlocks)
    return slot === 'weapon' ? { slot, weapon: oneOf(chance, weaponsOf(sheet.class, unlocks)), piece } : { slot, piece }
  })
}

export const withOffer = (sheet: HeroSheet, offer: Offer): HeroSheet => ({
  ...sheet,
  weapon: offer.slot === 'weapon' ? offer.weapon : sheet.weapon,
  equipment: { ...sheet.equipment, [offer.slot]: offer.piece },
})
