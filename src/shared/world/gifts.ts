import { ATTRIBUTES, type Attributes } from './attributes.ts'
import type { Stats } from './stats.ts'

// In ashes, for each step in turn. All together, they at most double the power of a hero.
export const GIFTS = {
  health: { prices: [40, 80, 140] },
  strength: { prices: [70] },
  speed: { prices: [70] },
  dexterity: { prices: [70] },
  magic: { prices: [70] },
  dash: { prices: [220] },
  revival: { prices: [280] },
} as const satisfies Record<string, { prices: readonly number[] }>

export type GiftId = keyof typeof GIFTS

// How many steps of each are held.
export type Gifts = Record<GiftId, number>

export const GIFT_IDS = Object.keys(GIFTS) as [GiftId, ...GiftId[]]

export const NO_GIFTS: Gifts = { health: 0, strength: 0, speed: 0, dexterity: 0, magic: 0, dash: 0, revival: 0 }

// What a step gives.
export const GIFT_STEPS = { health: 5, attribute: 1 }

export const giftedAttributes = (attributes: Attributes, gifts: Gifts): Attributes =>
  Object.fromEntries(
    ATTRIBUTES.map((attribute) => [attribute, attributes[attribute] + gifts[attribute] * GIFT_STEPS.attribute]),
  ) as Attributes

// But for attributes, which are given once, at the start of the run.
export const applyGifts = (stats: Stats, { health, dash, revival }: Gifts): void => {
  stats.maxHealth += health * GIFT_STEPS.health
  stats.dashes += dash
  stats.revives += revival
}
