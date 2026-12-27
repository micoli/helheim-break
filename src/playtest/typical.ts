import { chanceOf, shuffled } from '../shared/random.ts'
import { ATTRIBUTES, type Attribute, type Attributes } from '../shared/world/attributes.ts'
import { CLASS_NAMES, CLASSES, type ClassName } from '../shared/world/classes.ts'
import { EFFECT_IDS, type EffectId, effectOf, effectsFor } from '../shared/world/effects.ts'
import { COMBINATION_NAMES, COMBINATIONS, type Element, type Trigger } from '../shared/world/elements.ts'
import { type Equipment, NO_EQUIPMENT, type Piece, SLOTS, type Slot } from '../shared/world/equipment.ts'
import { NO_GIFTS } from '../shared/world/gifts.ts'
import type { ArmedPurchase } from '../shared/world/purchase.ts'
import { HALT, HERO } from '../shared/world/rules.ts'
import type { HeroSheet } from '../shared/world/state.ts'
import { statsOf } from '../shared/world/stats.ts'
import { canUse, UNLOCK_IDS, type UnlockId, weaponsOf } from '../shared/world/unlocks.ts'
import { WEAPONS, type WeaponName } from '../shared/world/weapons.ts'

export interface Loadout {
  class: ClassName
  weapon: WeaponName
}

// Weapons to unlock included.
export const LOADOUTS: readonly Loadout[] = CLASS_NAMES.flatMap((name) =>
  weaponsOf(name, UNLOCK_IDS).map((weapon) => ({ class: name, weapon })),
)

// No more than the weapon asks for, as in the first runs of a player.
export const unlocksFor = ({ class: name, weapon }: Loadout): UnlockId[] =>
  canUse(name, weapon, []) ? [] : UNLOCK_IDS.filter((id) => canUse(name, weapon, [id]))

export const nameOf = ({ class: name, weapon }: Loadout): string => `${name} with ${weapon}`

export const isSame = (a: Loadout, b: Loadout): boolean => a.class === b.class && a.weapon === b.weapon

const mainOf = ({ attributes }: { attributes: Attributes }): Attribute =>
  ATTRIBUTES.reduce((best, attribute) => (attributes[attribute] > attributes[best] ? attribute : best))

// Half of the points where the class is best, the others shared out, health coming first for all but the berserker.
// When the weapon follows another attribute, both get as much.
const orderOf = ({ class: name, weapon }: Loadout): Attribute[] => {
  const main = mainOf(CLASSES[name])
  const { attribute } = WEAPONS[weapon]
  // Its own attribute only brings health then.
  if (attribute !== main && main === 'strength') return [attribute, main, attribute]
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

// Armour first, since it serves everyone.
export const purchaseOf = (loadout: Loadout): ArmedPurchase => ({ ...loadout, worn: ['armour'] })

// About what the whole runs of the simulated player show. Weapons lag behind, since few offers are of the kind held.
const levelOf = (slot: Slot, floor: number): number => {
  if (slot === 'weapon') return 1 + Math.floor((floor - 1) / 3)
  if (floor === 1) return slot === 'armour' ? 1 : 0
  return 1 + Math.round((floor - 1) * 0.42)
}
const effectsBy = (floor: number): number => Math.min(SLOTS.length * 2, Math.round((floor - 1) * 0.65))

// Which effects come changes with `turn`, their number with the floor.
export const typicalEquipment = (floor: number, turn = 0, only?: readonly EffectId[]): Equipment => {
  const pieces: Record<Slot, Piece | null> = { ...NO_EQUIPMENT }
  for (const slot of SLOTS) {
    const level = levelOf(slot, floor)
    if (level) pieces[slot] = { level, effects: [] }
  }
  const chance = chanceOf(floor * 7919 + turn)
  const places = shuffled(chance, [...SLOTS, ...SLOTS]).filter((slot) => pieces[slot])
  for (const slot of only ? SLOTS : places.slice(0, effectsBy(floor))) {
    const effects = pieces[slot]?.effects
    if (!effects) continue
    const known = effectsFor(slot).filter((id) => !effects.includes(id))
    if (only) effects.push(...known.filter((id) => only.includes(id)))
    else effects.push(shuffled(chance, known)[0]!)
  }
  return pieces as Equipment
}

const effectOn = (trigger: Trigger, element: Element): EffectId =>
  EFFECT_IDS.find((id) => effectOf(id).trigger === trigger && effectOf(id).element === element)!

// Each effect by itself, then two that make each combination, from the attack and from the special.
export const KITS: readonly (readonly EffectId[])[] = [
  ...EFFECT_IDS.map((id) => [id]),
  ...COMBINATION_NAMES.map((name) => {
    const [first, second] = COMBINATIONS[name].elements
    return [effectOn('attack', first), effectOn('special', second)]
  }),
]

// The share of their health a hero enters a room with, once it has outgrown that of the first floors.
const ENTERED = 0.6

// A hero seldom enters a room with all their health.
export const typicalSheet = (floor: number, loadout: Loadout, equipment = typicalEquipment(floor)): HeroSheet => {
  const outfit = { attributes: typicalAttributes(floor, loadout), gifts: NO_GIFTS, weapon: loadout.weapon, equipment, items: [] }
  const { maxHealth } = statsOf(outfit)
  return {
    class: loadout.class,
    health: Math.max(Math.min(HERO.health, maxHealth), maxHealth * ENTERED),
    ...outfit,
    shield: 0,
    revivesUsed: 0,
  }
}
