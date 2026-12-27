import { type Figure, type Figures, figuresOf } from './attributes.ts'
import { effectOf, type Power } from './effects.ts'
import type { Element, Trigger } from './elements.ts'
import { FIGURES_OF, SLOTS } from './equipment.ts'
import { applyGifts } from './gifts.ts'
import { itemOf } from './items.ts'
import type { HeroSheet } from './state.ts'
import { WEAPONS } from './weapons.ts'

export interface Stats extends Figures {
  finisher: number
  reach: number
  leech: number
  dashes: number
  riposte: number
  taken: number
  perKill: number
  revives: number
  // What heals won in rooms are multiplied by.
  healing: number
  elements: Record<Trigger, Element[]>
}

export type StatName = Exclude<keyof Stats, 'elements'>

// What no attribute acts on.
const BASE: Omit<Stats, Figure | 'elements'> = {
  finisher: 1,
  reach: 1,
  leech: 0,
  dashes: 1,
  riposte: 1,
  taken: 1,
  perKill: 0,
  revives: 0,
  healing: 1,
}

export type Outfit = Pick<HeroSheet, 'attributes' | 'gifts' | 'weapon' | 'equipment' | 'items'>

const wear = (stats: Stats, { weapon, armour, boots, amulet }: Outfit['equipment']): void => {
  stats.damage *= FIGURES_OF.weapon(weapon.level).damage
  if (armour) stats.taken *= FIGURES_OF.armour(armour.level).taken
  if (boots) {
    const { speed, dashRecharge, dashDamage } = FIGURES_OF.boots(boots.level)
    stats.speed *= speed
    stats.dashRecharge *= dashRecharge
    stats.dashDamage += dashDamage
  }
  if (!amulet) return
  const { special, healing } = FIGURES_OF.amulet(amulet.level)
  stats.special *= special
  stats.healing *= healing
}

const powersOf = ({ equipment, items }: Outfit): Power[] => [
  ...SLOTS.flatMap((slot) => equipment[slot]?.effects ?? []).map(effectOf),
  ...items.map(itemOf),
]

export const statsOf = (outfit: Outfit): Stats => {
  const { attributes, gifts, weapon, equipment } = outfit
  const stats: Stats = {
    ...BASE,
    ...figuresOf(attributes, WEAPONS[weapon].attribute),
    elements: { attack: [], special: [], dash: [], hurt: [] },
  }
  applyGifts(stats, gifts)
  wear(stats, equipment)
  for (const { element, trigger, apply } of powersOf(outfit)) {
    apply(stats)
    const own = stats.elements[trigger]
    if (element && !own.includes(element)) own.push(element)
  }
  return stats
}

export const healedBy = (hero: Outfit & { health: number }, amount: number): number => {
  const { maxHealth, healing } = statsOf(hero)
  return Math.min(maxHealth, hero.health + amount * healing)
}
