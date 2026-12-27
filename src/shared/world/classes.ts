import type { Attributes } from './attributes.ts'
import type { SpecialName } from './specials.ts'
import type { WeaponName } from './weapons.ts'

export const CLASS_NAMES = ['berserker', 'scout', 'hunter', 'volva'] as const
export type ClassName = (typeof CLASS_NAMES)[number]

interface HeroClass {
  // Those of the start of a run.
  attributes: Attributes
  special: SpecialName
  // Those there from the first run.
  weapons: readonly [WeaponName, ...WeaponName[]]
}

const OTHERS: Attributes = { strength: 4, speed: 4, dexterity: 4, magic: 4 }

export const CLASSES: Record<ClassName, HeroClass> = {
  berserker: { attributes: { ...OTHERS, strength: 8 }, special: 'whirl', weapons: ['sword', 'axe'] },
  scout: { attributes: { ...OTHERS, speed: 8 }, special: 'flash', weapons: ['daggers', 'sword'] },
  hunter: { attributes: { ...OTHERS, dexterity: 8 }, special: 'fan', weapons: ['bow', 'daggers'] },
  volva: { attributes: { ...OTHERS, magic: 8 }, special: 'runes', weapons: ['rune-staff', 'sword'] },
}

export const canUse = (name: ClassName, weapon: WeaponName): boolean => CLASSES[name].weapons.includes(weapon)
