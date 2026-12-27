import { ATTRIBUTES, type Attribute, type Attributes, figuresOf } from '../shared/world/attributes.ts'
import { CLASS_NAMES, CLASSES, type ClassName } from '../shared/world/classes.ts'
import { HALT, HERO } from '../shared/world/rules.ts'
import type { HeroSheet } from '../shared/world/state.ts'
import { WEAPONS, type WeaponName } from '../shared/world/weapons.ts'

export interface Loadout {
  class: ClassName
  weapon: WeaponName
}

export const LOADOUTS: readonly Loadout[] = CLASS_NAMES.flatMap((name) => CLASSES[name].weapons.map((weapon) => ({ class: name, weapon })))

export const nameOf = ({ class: name, weapon }: Loadout): string => `${name} with ${weapon}`

export const isSame = (a: Loadout, b: Loadout): boolean => a.class === b.class && a.weapon === b.weapon

const mainOf = ({ attributes }: { attributes: Attributes }): Attribute =>
  ATTRIBUTES.reduce((best, attribute) => (attributes[attribute] > attributes[best] ? attribute : best))

// Half of the points where the class is best, the others shared out, health coming first for all but the berserker.
// When the weapon follows another attribute, both get as much.
const orderOf = ({ class: name, weapon }: Loadout): Attribute[] => {
  const main = mainOf(CLASSES[name])
  const { attribute } = WEAPONS[weapon]
  if (attribute !== main) return attribute === 'strength' ? [main, attribute] : [main, attribute, 'strength']
  const others = ATTRIBUTES.filter((each) => each !== main)
  if (main === 'strength') return others.flatMap((other) => [main, other])
  return others.filter((other) => other !== 'strength').flatMap((other) => [main, 'strength', main, other])
}

// Those of a hero who climbed there from the first floor.
export const typicalAttributes = (floor: number, loadout: Loadout): Attributes => {
  const attributes = { ...CLASSES[loadout.class].attributes }
  const order = orderOf(loadout)
  for (let i = 0; i < (floor - 1) * HALT.points; i++) attributes[order[i % order.length]!]++
  return attributes
}

// A hero seldom enters a room with all their health.
export const typicalSheet = (floor: number, loadout: Loadout): HeroSheet => {
  const attributes = typicalAttributes(floor, loadout)
  const { maxHealth } = figuresOf(attributes, WEAPONS[loadout.weapon].attribute)
  return { class: loadout.class, health: Math.min(HERO.health, maxHealth), attributes, weapon: loadout.weapon }
}
