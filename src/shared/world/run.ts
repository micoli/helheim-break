import { type Chance, chanceOf, oneOf } from '../random.ts'
import type { Room } from '../room/compile.ts'
import type { RoomJson } from '../room/schema.ts'
import { ATTRIBUTES, type Attributes, BERSERKER, pointsIn, withPoints } from './attributes.ts'
import { BOSS_FLOOR, fightOf } from './fight.ts'
import { createHero } from './hero.ts'
import { HALT, HEAL_SHARE } from './rules.ts'
import type { Hero, HeroSheet, World } from './state.ts'
import { statsOf } from './upgrades.ts'
import { createWorld } from './world.ts'

export const LAST_FLOOR = BOSS_FLOOR
export const ROOMS_PER_FLOOR = 5

export type Reward = 'heal'

export interface Halt {
  // Points still to place.
  points: number
}

// A run as it was on entering its current room, or as it is at a halt: all there is to save.
export interface Run {
  version: 3
  chance: Chance
  floor: number
  // Those entered on this floor, the current one last.
  rooms: string[]
  // Those of the floor before.
  before: string[]
  // What the current room gives, or the next one at a halt; nothing for the boss.
  reward: Reward | null
  // After the last room of the floor, before the next floor.
  halt: Halt | null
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

const maxHealthOf = (attributes: Attributes): number => statsOf({ attributes, upgrades: [] }).maxHealth

export const startRun = (seed: number, stock: readonly RoomJson[]): Run => {
  const chance = chanceOf(seed)
  return {
    version: 3,
    chance,
    ...withNextRoom(chance, { floor: 1, rooms: [], before: [] }, stock),
    reward: 'heal',
    halt: null,
    heroes: [{ health: maxHealthOf(BERSERKER), attributes: BERSERKER }],
    time: 0,
    kills: 0,
  }
}

// The world gets draws of its own, so that entering the room again gives the same fight.
export const enterRoom = (run: Run, room: Room): World => {
  const chance = { state: (run.chance.state ^ 0x9e3779b9) >>> 0 }
  const heroes = run.heroes.map((sheet) => createHero(room.entry, sheet))
  return createWorld(heroes, fightOf(chance, run.floor, room.json.kind), chance)
}

const healed = ({ health }: HeroSheet, maxHealth: number, share: number): number => Math.min(maxHealth, health + maxHealth * share)

export type DoorOffer = Reward | 'boss'

export const giveReward = ({ reward }: Run, { heroes }: World): void => {
  if (reward !== 'heal') return
  for (const hero of heroes) hero.health = healed(hero, statsOf(hero).maxHealth, HEAL_SHARE)
}

// One for each door, null for one that stays shut.
export const offersOf = ({ floor, rooms }: Run): (DoorOffer | null)[] =>
  floor === LAST_FLOOR && rooms.length === ROOMS_PER_FLOOR - 1 ? ['boss', null] : ['heal', 'heal']

const sheetOf = ({ health, attributes }: Hero): HeroSheet => ({ health, attributes })

const rested = (sheet: HeroSheet): HeroSheet => ({ ...sheet, health: healed(sheet, maxHealthOf(sheet.attributes), HALT.heal) })

// To the next room, or to the halt once the floor is done.
export const goThrough = (run: Run, world: World, offer: DoorOffer, stock: readonly RoomJson[]): Run => {
  const chance = { state: (run.chance.state + 0x6d2b79f5) >>> 0 }
  const heroes = world.heroes.map(sheetOf)
  const next: Run = {
    ...run,
    chance,
    reward: offer === 'boss' ? null : offer,
    time: run.time + world.time,
    kills: run.kills + world.kills,
  }
  if (isFloorDone(run)) return { ...next, halt: { points: HALT.points }, heroes: heroes.map(rested) }
  return { ...next, ...withNextRoom(chance, run, stock), heroes }
}

const strengthened = (sheet: HeroSheet, points: Attributes): HeroSheet => {
  const attributes = withPoints(sheet.attributes, points)
  return { attributes, health: sheet.health + maxHealthOf(attributes) - maxHealthOf(sheet.attributes) }
}

// For good: nothing takes a point back afterwards.
export const placePoints = (run: Run, points: Attributes): Run => {
  const left = run.halt ? run.halt.points - pointsIn(points) : -1
  if (left < 0 || ATTRIBUTES.some((attribute) => points[attribute] < 0)) throw new Error('These points cannot be placed')
  return { ...run, halt: { points: left }, heroes: run.heroes.map((sheet) => strengthened(sheet, points)) }
}

// The only way from a floor to the next.
export const climb = (run: Run, stock: readonly RoomJson[]): Run => {
  if (run.halt?.points !== 0) throw new Error('A floor is only left from its halt, once every point is placed')
  const chance = { ...run.chance }
  return { ...run, ...withNextRoom(chance, { floor: run.floor + 1, rooms: [], before: run.rooms }, stock), chance, halt: null }
}
