import { type Chance, shuffled } from '../random.ts'
import type { Power } from './effects.ts'
import type { Hero } from './state.ts'

interface FloorItem extends Power {
  // How many blows it takes before the hero does.
  shield?: number
}

// Stronger than equipment, since they are gone at the halt.
export const ITEMS = {
  'burning-blade': { element: 'fire', trigger: 'attack', apply: (stats) => (stats.damage *= 1.25) },
  'thunder-gauntlets': { element: 'lightning', trigger: 'attack', apply: (stats) => (stats.haste *= 1.25) },
  'blood-cup': { element: 'blood', trigger: 'attack', apply: (stats) => (stats.perKill += 1.5) },
  'frost-boots': { element: 'frost', trigger: 'dash', apply: (stats) => (stats.dashDamage += 2) },
  'ice-crown': { element: 'frost', trigger: 'special', apply: (stats) => (stats.radius *= 1.5) },
  'storm-rune': { element: 'lightning', trigger: 'special', apply: (stats) => (stats.recharge *= 0.6) },
  'fenrir-claw': { element: 'blood', trigger: 'special', apply: (stats) => (stats.special *= 1.8) },
  'ember-cloak': { element: 'fire', trigger: 'hurt', apply: (stats) => (stats.taken *= 0.7) },
  'raven-eye': { element: null, trigger: 'attack', apply: (stats) => (stats.critical += 0.2) },
  'sleipnir-shoe': {
    element: null,
    trigger: 'dash',
    apply: (stats) => {
      stats.dashes += 1
      stats.speed *= 1.15
    },
  },
  'oak-shield': { element: null, trigger: 'hurt', apply: () => {}, shield: 3 },
} satisfies Record<string, FloorItem>

export type ItemId = keyof typeof ITEMS

export const ITEM_IDS = Object.keys(ITEMS) as [ItemId, ...ItemId[]]
export const ITEM_CHOICES = 3

export const itemOf = (id: ItemId): FloorItem => ITEMS[id]

export const drawItems = (chance: Chance, count: number): ItemId[] => shuffled(chance, ITEM_IDS).slice(0, count)

// Acts at once, and adds up with those already held, itself included.
export const takeItem = (hero: Pick<Hero, 'items' | 'shield'>, id: ItemId): void => {
  hero.items.push(id)
  hero.shield += itemOf(id).shield ?? 0
}
