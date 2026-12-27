import { type ClassName, canUse } from './classes.ts'
import { WEAPON_PRICES } from './hacksilver.ts'
import type { WeaponName } from './weapons.ts'

// Who the hero is and what they buy before a run, free to change until it starts.
export interface Purchase {
  class: ClassName
  weapon: WeaponName | null
}

export type ArmedPurchase = Purchase & { weapon: WeaponName }

export const NO_PURCHASE: Purchase = { class: 'berserker', weapon: null }

// What the new class cannot use is given back.
export const withClass = ({ weapon }: Purchase, name: ClassName): Purchase => ({
  class: name,
  weapon: weapon && canUse(name, weapon) ? weapon : null,
})

export const costOf = ({ weapon }: Pick<Purchase, 'weapon'>): number => (weapon ? WEAPON_PRICES[weapon] : 0)

export const isArmed = (purchase: Purchase): purchase is ArmedPurchase => purchase.weapon !== null

export const isWithin = (purchase: Purchase, hacksilver: number): boolean => costOf(purchase) <= hacksilver
