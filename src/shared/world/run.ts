import { type Chance, chanceOf, oneOf, shuffled } from '../random.ts'
import type { Room } from '../room/compile.ts'
import type { RoomJson, Tier } from '../room/schema.ts'
import { createHero } from './hero.ts'
import { HEAL_SHARE, HERO } from './rules.ts'
import type { World } from './state.ts'
import { choicesOf, type RewardKind, statsOf, UPGRADE_KINDS, type UpgradeId } from './upgrades.ts'
import { createWorld } from './world.ts'

export const TIERS_OF_RUN: readonly Tier[] = ['1', '1', '2', '2', '3', 'boss']

export interface HeroSheet {
  health: number
  upgrades: UpgradeId[]
  revivesUsed: number
}

// A run as it was on entering its current room: all there is to save.
export interface Run {
  version: 1
  chance: Chance
  depth: number
  rooms: string[]
  // What the current room gives; nothing for the boss.
  reward: RewardKind | null
  heroes: HeroSheet[]
  time: number
  kills: number
}

const drawRoom = (chance: Chance, rooms: readonly RoomJson[], depth: number, used: readonly string[]): string => {
  const tier = TIERS_OF_RUN[depth]
  const left = rooms.filter((room) => room.tier === tier && !used.includes(room.id)).sort((a, b) => (a.id < b.id ? -1 : 1))
  if (!left.length) throw new Error(`No room left of tier ${tier}`)
  return oneOf(chance, left).id
}

export const startRun = (seed: number, rooms: readonly RoomJson[]): Run => {
  const chance = chanceOf(seed)
  return {
    version: 1,
    chance,
    depth: 0,
    rooms: [drawRoom(chance, rooms, 0, [])],
    reward: oneOf(chance, UPGRADE_KINDS),
    heroes: [{ health: HERO.health, upgrades: [], revivesUsed: 0 }],
    time: 0,
    kills: 0,
  }
}

export const isLastRoom = ({ depth }: Run) => depth === TIERS_OF_RUN.length - 1

// The world gets draws of its own, so that entering the room again gives the same fight.
export const enterRoom = (run: Run, room: Room): World =>
  createWorld(
    run.heroes.map(({ health, upgrades, revivesUsed }) => createHero(room.entry, health, upgrades, revivesUsed)),
    { state: (run.chance.state ^ 0x9e3779b9) >>> 0 },
  )

export type DoorOffer = RewardKind | 'boss'

export interface Spoils {
  choices: UpgradeId[] | null
  // One for each door, null for one that stays shut.
  offers: (DoorOffer | null)[]
}

// What winning the fight of a room gives, a heal being given at once.
export const spoilsOf = (run: Run, world: World): Spoils => {
  const chance = { ...run.chance }
  const [hero] = world.heroes
  const { maxHealth } = statsOf(hero!.upgrades)
  if (run.reward === 'heal') hero!.health = Math.min(maxHealth, hero!.health + maxHealth * HEAL_SHARE)
  const choices = run.reward && run.reward !== 'heal' ? choicesOf(chance, run.reward, hero!.upgrades) : null
  if (run.depth === TIERS_OF_RUN.length - 2) return { choices, offers: ['boss', null] }
  const kinds: RewardKind[] = hero!.health < maxHealth * 0.6 ? ['heal', ...UPGRADE_KINDS] : [...UPGRADE_KINDS]
  const offers = shuffled(chance, kinds).slice(0, 2)
  // Whoever is badly hurt is always offered a heal.
  if (hero!.health < maxHealth * 0.35 && !offers.includes('heal')) offers[0] = 'heal'
  return { choices, offers }
}

export const takeUpgrade = (world: World, index: number, id: UpgradeId): void => {
  const hero = world.heroes[index]!
  const before = statsOf(hero.upgrades)
  hero.upgrades.push(id)
  const after = statsOf(hero.upgrades)
  hero.health += after.maxHealth - before.maxHealth
  hero.dashes += after.dashes - before.dashes
}

export const goThrough = (run: Run, world: World, offer: DoorOffer, rooms: readonly RoomJson[]): Run => {
  const chance = { state: (run.chance.state + 0x6d2b79f5) >>> 0 }
  const depth = run.depth + 1
  return {
    ...run,
    depth,
    rooms: [...run.rooms, drawRoom(chance, rooms, depth, run.rooms)],
    chance,
    reward: offer === 'boss' ? null : offer,
    heroes: world.heroes.map(({ health, upgrades, revivesUsed }) => ({ health, upgrades: [...upgrades], revivesUsed })),
    time: run.time + world.time,
    kills: run.kills + world.kills,
  }
}
