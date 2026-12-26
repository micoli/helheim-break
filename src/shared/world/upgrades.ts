import { type Chance, shuffled } from '../random.ts'
import { HERO } from './rules.ts'

export const UPGRADE_KINDS = ['attack', 'special', 'dash', 'health'] as const
export type UpgradeKind = (typeof UPGRADE_KINDS)[number]
export type RewardKind = UpgradeKind | 'heal'

export interface Stats {
  maxHealth: number
  speed: number
  damage: number
  finisher: number
  haste: number
  reach: number
  special: number
  radius: number
  recharge: number
  leech: number
  dashes: number
  dashDamage: number
  riposte: number
  taken: number
  perKill: number
  revives: number
}

const BASE: Stats = {
  maxHealth: HERO.health,
  speed: 1,
  damage: 1,
  finisher: 1,
  haste: 1,
  reach: 1,
  special: 1,
  radius: 1,
  recharge: 1,
  leech: 0,
  dashes: 1,
  dashDamage: 0,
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

export const UPGRADES = {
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
export const UPGRADE_IDS = Object.keys(UPGRADES) as UpgradeId[]

export const statsOf = (upgrades: readonly UpgradeId[]): Stats => {
  const stats = { ...BASE }
  for (const id of upgrades) UPGRADES[id].apply(stats)
  return stats
}

const CHOICES = 3

export const choicesOf = (chance: Chance, kind: UpgradeKind, owned: readonly UpgradeId[]): UpgradeId[] => {
  const left = UPGRADE_IDS.filter((id) => owned.filter((each) => each === id).length < UPGRADES[id].most)
  const wanted = shuffled(chance, left.filter((id) => UPGRADES[id].kind === kind)) // biome-ignore format: a line
  const others = shuffled(chance, left.filter((id) => UPGRADES[id].kind !== kind)) // biome-ignore format: a line
  return [...wanted, ...others].slice(0, CHOICES)
}
