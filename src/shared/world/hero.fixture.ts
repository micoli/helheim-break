import { CLASSES } from './classes.ts'
import type { EffectId } from './effects.ts'
import { type Equipment, NO_EQUIPMENT } from './equipment.ts'
import { NO_GIFTS } from './gifts.ts'
import { HERO } from './rules.ts'
import type { HeroSheet } from './state.ts'

export const sheetOf = (sheet: Partial<HeroSheet> = {}): HeroSheet => ({
  class: 'berserker',
  health: HERO.health,
  attributes: CLASSES.berserker.attributes,
  gifts: NO_GIFTS,
  weapon: 'sword',
  equipment: NO_EQUIPMENT,
  items: [],
  shield: 0,
  revivesUsed: 0,
  ...sheet,
})

// All on the weapon, whatever the slots they belong to.
export const carrying = (...effects: EffectId[]): Equipment => ({ ...NO_EQUIPMENT, weapon: { level: 1, effects } })
