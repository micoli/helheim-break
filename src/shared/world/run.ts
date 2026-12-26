import { type Chance, chanceOf, oneOf } from '../random.ts'
import type { Room } from '../room/compile.ts'
import type { RoomJson } from '../room/schema.ts'
import { BOSS_FLOOR, fightOf } from './fight.ts'
import { createHero } from './hero.ts'
import { HEAL_SHARE, HERO } from './rules.ts'
import type { World } from './state.ts'
import { statsOf } from './upgrades.ts'
import { createWorld } from './world.ts'

export const LAST_FLOOR = BOSS_FLOOR
export const ROOMS_PER_FLOOR = 5

export type Reward = 'heal'

export interface HeroSheet {
  health: number
}

// A run as it was on entering its current room: all there is to save.
export interface Run {
  version: 2
  chance: Chance
  floor: number
  // Those entered on this floor, the current one last.
  rooms: string[]
  // Those of the floor before.
  before: string[]
  // What the current room gives; nothing for the boss.
  reward: Reward | null
  heroes: HeroSheet[]
  time: number
  kills: number
}

type Place = Pick<Run, 'floor' | 'rooms' | 'before'>

const isFloorDone = ({ rooms }: Place) => rooms.length === ROOMS_PER_FLOOR

export const isLastRoom = (place: Place) => place.floor === LAST_FLOOR && isFloorDone(place)

const withNextRoom = (chance: Chance, { floor, rooms, before }: Place, stock: readonly RoomJson[]): Place => {
  const kind = isLastRoom({ floor, rooms: [...rooms, ''], before }) ? 'boss' : 'fight'
  const left = stock.filter((room) => room.kind === kind && !rooms.includes(room.id)).sort((a, b) => (a.id < b.id ? -1 : 1))
  if (!left.length) throw new Error(`No ${kind} room left`)
  const fresh = left.filter(({ id }) => !before.includes(id))
  return { floor, rooms: [...rooms, oneOf(chance, fresh.length ? fresh : left).id], before }
}

// The only way from a floor to the next.
const climb = ({ floor, rooms }: Place): Place => ({ floor: floor + 1, rooms: [], before: rooms })

export const startRun = (seed: number, stock: readonly RoomJson[]): Run => {
  const chance = chanceOf(seed)
  return {
    version: 2,
    chance,
    ...withNextRoom(chance, { floor: 1, rooms: [], before: [] }, stock),
    reward: 'heal',
    heroes: [{ health: HERO.health }],
    time: 0,
    kills: 0,
  }
}

// The world gets draws of its own, so that entering the room again gives the same fight.
export const enterRoom = (run: Run, room: Room): World => {
  const chance = { state: (run.chance.state ^ 0x9e3779b9) >>> 0 }
  const heroes = run.heroes.map(({ health }) => createHero(room.entry, health, [], 0))
  return createWorld(heroes, fightOf(chance, run.floor, room.json.kind), chance)
}

export type DoorOffer = Reward | 'boss'

export const giveReward = ({ reward }: Run, { heroes }: World): void => {
  if (reward !== 'heal') return
  for (const hero of heroes) {
    const { maxHealth } = statsOf(hero.upgrades)
    hero.health = Math.min(maxHealth, hero.health + maxHealth * HEAL_SHARE)
  }
}

// One for each door, null for one that stays shut.
export const offersOf = ({ floor, rooms }: Run): (DoorOffer | null)[] =>
  floor === LAST_FLOOR && rooms.length === ROOMS_PER_FLOOR - 1 ? ['boss', null] : ['heal', 'heal']

export const goThrough = (run: Run, world: World, offer: DoorOffer, stock: readonly RoomJson[]): Run => {
  const chance = { state: (run.chance.state + 0x6d2b79f5) >>> 0 }
  return {
    ...run,
    ...withNextRoom(chance, isFloorDone(run) ? climb(run) : run, stock),
    chance,
    reward: offer === 'boss' ? null : offer,
    heroes: world.heroes.map(({ health }) => ({ health })),
    time: run.time + world.time,
    kills: run.kills + world.kills,
  }
}
