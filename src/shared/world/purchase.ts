import type { ClassName } from './classes.ts'
import { type Equipment, NO_EQUIPMENT, simplePiece, type WornSlot } from './equipment.ts'
import { SIMPLE_PRICES, WEAPON_PRICES } from './hacksilver.ts'
import { canUse, type UnlockId } from './unlocks.ts'
import type { WeaponName } from './weapons.ts'

// Who the hero is and what they buy before a run, free to change until it starts.
export interface Purchase {
  class: ClassName
  weapon: WeaponName | null
  // Simple pieces, one for each slot at most.
  worn: readonly WornSlot[]
}

export type ArmedPurchase = Purchase & { weapon: WeaponName }

export const NO_PURCHASE: Purchase = { class: 'berserker', weapon: null, worn: [] }

// What the new class cannot use is given back.
export const withClass = ({ weapon, worn }: Purchase, name: ClassName, unlocks: readonly UnlockId[] = []): Purchase => ({
  class: name,
  weapon: weapon && canUse(name, weapon, unlocks) ? weapon : null,
  worn,
})

export const withWorn = (purchase: Purchase, slot: WornSlot): Purchase => ({ ...purchase, worn: [...without(purchase, slot).worn, slot] })

export const without = (purchase: Purchase, slot: WornSlot): Purchase => ({
  ...purchase,
  worn: purchase.worn.filter((each) => each !== slot),
})

export const costOf = ({ weapon, worn }: Pick<Purchase, 'weapon' | 'worn'>): number =>
  worn.reduce((sum, slot) => sum + SIMPLE_PRICES[slot], weapon ? WEAPON_PRICES[weapon] : 0)

export const isArmed = (purchase: Purchase): purchase is ArmedPurchase => purchase.weapon !== null

export const isWithin = (purchase: Purchase, hacksilver: number): boolean => costOf(purchase) <= hacksilver

export const equipmentFrom = ({ worn }: Purchase): Equipment => ({
  ...NO_EQUIPMENT,
  ...Object.fromEntries(worn.map((slot) => [slot, simplePiece()])),
})
