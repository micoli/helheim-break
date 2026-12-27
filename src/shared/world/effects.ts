import type { Element, Trigger } from './elements.ts'
import type { Slot } from './equipment.ts'
import type { Stats } from './stats.ts'

// What an effect or a floor item does by itself.
export interface Power {
  // Put on enemies by the trigger.
  element: Element | null
  trigger: Trigger
  apply: (stats: Stats) => void
}

interface Effect extends Power {
  element: Element
  // Those whose pieces may carry it.
  slots: readonly Slot[]
}

export const EFFECTS = {
  sharp: { slots: ['weapon'], element: 'fire', trigger: 'attack', apply: (stats) => (stats.damage *= 1.12) },
  swift: { slots: ['weapon'], element: 'lightning', trigger: 'attack', apply: (stats) => (stats.haste *= 1.1) },
  long: { slots: ['weapon'], element: 'frost', trigger: 'attack', apply: (stats) => (stats.reach *= 1.15) },
  finisher: { slots: ['weapon'], element: 'blood', trigger: 'attack', apply: (stats) => (stats.finisher *= 1.3) },
  wide: { slots: ['amulet'], element: 'frost', trigger: 'special', apply: (stats) => (stats.radius *= 1.25) },
  quick: { slots: ['amulet'], element: 'lightning', trigger: 'special', apply: (stats) => (stats.recharge *= 0.8) },
  heavy: { slots: ['amulet'], element: 'fire', trigger: 'special', apply: (stats) => (stats.special *= 1.3) },
  leech: { slots: ['amulet'], element: 'blood', trigger: 'special', apply: (stats) => (stats.leech += 1) },
  double: { slots: ['boots'], element: 'lightning', trigger: 'dash', apply: (stats) => (stats.dashes += 1) },
  piercing: { slots: ['boots'], element: 'fire', trigger: 'dash', apply: (stats) => (stats.dashDamage += 0.8) },
  fleet: { slots: ['boots'], element: 'frost', trigger: 'dash', apply: (stats) => (stats.speed *= 1.1) },
  riposte: { slots: ['weapon', 'boots'], element: 'blood', trigger: 'dash', apply: (stats) => (stats.riposte *= 1.4) },
  vigour: { slots: ['armour'], element: 'fire', trigger: 'hurt', apply: (stats) => (stats.maxHealth += 20) },
  armour: { slots: ['armour'], element: 'frost', trigger: 'hurt', apply: (stats) => (stats.taken *= 0.88) },
  thirst: { slots: ['armour', 'amulet'], element: 'blood', trigger: 'hurt', apply: (stats) => (stats.perKill += 0.5) },
  revival: { slots: ['armour'], element: 'lightning', trigger: 'hurt', apply: (stats) => (stats.revives += 1) },
} satisfies Record<string, Effect>

export type EffectId = keyof typeof EFFECTS

export const EFFECT_IDS = Object.keys(EFFECTS) as [EffectId, ...EffectId[]]

export const effectOf = (id: EffectId): Effect => EFFECTS[id]

export const effectsFor = (slot: Slot): EffectId[] => EFFECT_IDS.filter((id) => effectOf(id).slots.includes(slot))
