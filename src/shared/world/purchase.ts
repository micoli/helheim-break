import { WEAPON_PRICES } from './hacksilver.ts'
import type { WeaponName } from './weapons.ts'

// What a hero buys before a run, free to change until it starts.
export interface Purchase {
  weapon: WeaponName | null
}

export type ArmedPurchase = Purchase & { weapon: WeaponName }

export const NO_PURCHASE: Purchase = { weapon: null }

export const costOf = ({ weapon }: Purchase): number => (weapon ? WEAPON_PRICES[weapon] : 0)

export const isArmed = (purchase: Purchase): purchase is ArmedPurchase => purchase.weapon !== null

export const isWithin = (purchase: Purchase, hacksilver: number): boolean => costOf(purchase) <= hacksilver
