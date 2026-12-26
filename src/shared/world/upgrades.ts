import { type Figure, type Figures, figuresOf } from './attributes.ts'
import type { Hero } from './state.ts'
import { WEAPONS } from './weapons.ts'

type UpgradeKind = 'attack' | 'special' | 'dash' | 'health'

export interface Stats extends Figures {
  finisher: number
  reach: number
  leech: number
  dashes: number
  riposte: number
  taken: number
  perKill: number
  revives: number
}

// What no attribute acts on.
const BASE: Omit<Stats, Figure> = {
  finisher: 1,
  reach: 1,
  leech: 0,
  dashes: 1,
  riposte: 1,
  taken: 1,
  perKill: 0,
  revives: 0,
}

interface Upgrade {
  kind: UpgradeKind
  // How many times it can be picked in a run.
  most: number
  apply: (stats: Stats) => void
}

const UPGRADES = {
  sharp: { kind: 'attack', most: 3, apply: (stats) => (stats.damage *= 1.25) },
  swift: { kind: 'attack', most: 2, apply: (stats) => (stats.haste *= 1.2) },
  long: { kind: 'attack', most: 2, apply: (stats) => (stats.reach *= 1.2) },
  finisher: { kind: 'attack', most: 2, apply: (stats) => (stats.finisher *= 1.8) },
  wide: { kind: 'special', most: 2, apply: (stats) => (stats.radius *= 1.3) },
  quick: { kind: 'special', most: 2, apply: (stats) => (stats.recharge *= 0.7) },
  heavy: { kind: 'special', most: 2, apply: (stats) => (stats.special *= 1.5) },
  leech: { kind: 'special', most: 2, apply: (stats) => (stats.leech += 3) },
  double: { kind: 'dash', most: 2, apply: (stats) => (stats.dashes += 1) },
  piercing: { kind: 'dash', most: 2, apply: (stats) => (stats.dashDamage += 1) },
  fleet: { kind: 'dash', most: 2, apply: (stats) => (stats.speed *= 1.12) },
  riposte: { kind: 'dash', most: 2, apply: (stats) => (stats.riposte *= 1.6) },
  vigour: { kind: 'health', most: 3, apply: (stats) => (stats.maxHealth += 25) },
  armour: { kind: 'health', most: 2, apply: (stats) => (stats.taken *= 0.85) },
  thirst: { kind: 'health', most: 2, apply: (stats) => (stats.perKill += 2) },
  revival: { kind: 'health', most: 1, apply: (stats) => (stats.revives += 1) },
} satisfies Record<string, Upgrade>

export type UpgradeId = keyof typeof UPGRADES

export const statsOf = ({ attributes, weapon, upgrades }: Pick<Hero, 'attributes' | 'weapon' | 'upgrades'>): Stats => {
  const stats = { ...BASE, ...figuresOf(attributes, WEAPONS[weapon].attribute) }
  for (const id of upgrades) UPGRADES[id].apply(stats)
  return stats
}
