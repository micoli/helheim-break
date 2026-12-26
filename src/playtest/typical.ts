import { type Attributes, BERSERKER } from '../shared/world/attributes.ts'
import { HALT, HERO } from '../shared/world/rules.ts'
import type { HeroSheet } from '../shared/world/state.ts'
import type { WeaponName } from '../shared/world/weapons.ts'

// Half of the points where the class is best, the others shared out.
const ORDER = ['strength', 'speed', 'strength', 'dexterity', 'strength', 'magic'] as const

// Those of a berserker who climbed there from the first floor.
export const typicalAttributes = (floor: number): Attributes => {
  const attributes = { ...BERSERKER }
  for (let i = 0; i < (floor - 1) * HALT.points; i++) attributes[ORDER[i % ORDER.length]!]++
  return attributes
}

// A hero seldom enters a room with all their health.
export const typicalSheet = (floor: number, weapon: WeaponName = 'sword'): HeroSheet => ({
  health: HERO.health,
  attributes: typicalAttributes(floor),
  weapon,
})
