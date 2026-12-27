import { CLASSES, type ClassName } from './classes.ts'
import { type EffectId, effectsFor } from './effects.ts'
import type { Slot } from './equipment.ts'
import { ITEM_IDS, type ItemId } from './items.ts'
import type { WeaponName } from './weapons.ts'

type Unlock =
  | { kind: 'weapon'; weapon: WeaponName; classes: readonly ClassName[]; price: number }
  | { kind: 'effect'; effect: EffectId; price: number }
  | { kind: 'item'; item: ItemId; price: number }

// In ashes. All that is not here is open from the first run.
export const UNLOCKS = {
  spear: { kind: 'weapon', weapon: 'spear', classes: ['berserker', 'scout', 'hunter'], price: 120 },
  'volva-daggers': { kind: 'weapon', weapon: 'daggers', classes: ['volva'], price: 80 },
  riposte: { kind: 'effect', effect: 'riposte', price: 50 },
  leech: { kind: 'effect', effect: 'leech', price: 50 },
  double: { kind: 'effect', effect: 'double', price: 70 },
  revival: { kind: 'effect', effect: 'revival', price: 90 },
  'storm-rune': { kind: 'item', item: 'storm-rune', price: 50 },
  'fenrir-claw': { kind: 'item', item: 'fenrir-claw', price: 50 },
  'sleipnir-shoe': { kind: 'item', item: 'sleipnir-shoe', price: 70 },
} as const satisfies Record<string, Unlock>

export type UnlockId = keyof typeof UNLOCKS

export const UNLOCK_IDS = Object.keys(UNLOCKS) as [UnlockId, ...UnlockId[]]

export const unlockOf = (id: UnlockId): Unlock => UNLOCKS[id]

const lockedOf = (unlocks: readonly UnlockId[]): Unlock[] => UNLOCK_IDS.filter((id) => !unlocks.includes(id)).map(unlockOf)

export const weaponsOf = (name: ClassName, unlocks: readonly UnlockId[]): readonly WeaponName[] => [
  ...CLASSES[name].weapons,
  ...unlocks.map(unlockOf).flatMap((unlock) => (unlock.kind === 'weapon' && unlock.classes.includes(name) ? [unlock.weapon] : [])),
]

export const canUse = (name: ClassName, weapon: WeaponName, unlocks: readonly UnlockId[]): boolean =>
  weaponsOf(name, unlocks).includes(weapon)

export const openEffectsFor = (slot: Slot, unlocks: readonly UnlockId[]): EffectId[] => {
  const locked = lockedOf(unlocks)
  return effectsFor(slot).filter((id) => !locked.some((unlock) => unlock.kind === 'effect' && unlock.effect === id))
}

export const openItems = (unlocks: readonly UnlockId[]): ItemId[] => {
  const locked = lockedOf(unlocks)
  return ITEM_IDS.filter((id) => !locked.some((unlock) => unlock.kind === 'item' && unlock.item === id))
}
