import { distance } from '../geometry/polygon.ts'
import { type Chance, chanceOf, draw, oneOf, shuffled } from '../random.ts'
import { CHEST } from '../room/catalog.ts'
import type { Room } from '../room/compile.ts'
import type { RoomJson } from '../room/schema.ts'
import { ATTRIBUTES, type Attributes, pointsIn, withPoints } from './attributes.ts'
import { CLASSES, canUse } from './classes.ts'
import type { Offer } from './equipment.ts'
import { BOSS_FLOOR, fightOf } from './fight.ts'
import { healPriceOn, rewardOn, STARTING_HACKSILVER, wholeOf } from './hacksilver.ts'
import { createHero } from './hero.ts'
import { drawItems, ITEM_CHOICES, type ItemId, takeItem } from './items.ts'
import { type ArmedPurchase, costOf, equipmentFrom, isWithin } from './purchase.ts'
import { HALT, HEAL_SHARE } from './rules.ts'
import { offersAt } from './shop.ts'
import type { Hero, HeroSheet, World } from './state.ts'
import { healedBy, statsOf } from './stats.ts'
import { createWorld } from './world.ts'

export const LAST_FLOOR = BOSS_FLOOR
export const ROOMS_PER_FLOOR = 5

export const REWARDS = ['hacksilver', 'heal', 'item'] as const
export type Reward = (typeof REWARDS)[number]

export interface Halt {
  // Points still to place.
  points: number
  // Null once bought.
  offers: (Offer | null)[]
  // How many times they were drawn again.
  redraws: number
}

// A run as it was on entering its current room, or as it is at a halt: all there is to save.
export interface Run {
  version: 6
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
  hacksilver: number
  time: number
  kills: number
}

type Place = Pick<Run, 'floor' | 'rooms' | 'before'>

const isFloorDone = ({ rooms }: Place) => rooms.length === ROOMS_PER_FLOOR

export const isLastRoom = (place: Place) => place.floor === LAST_FLOOR && isFloorDone(place)

const orAll = <T>(values: T[], accepts: (value: T) => boolean): T[] => {
  const accepted = values.filter(accepts)
  return accepted.length ? accepted : values
}

const withNextRoom = (chance: Chance, { floor, rooms, before }: Place, stock: readonly RoomJson[]): Place => {
  const kind = isLastRoom({ floor, rooms: [...rooms, ''], before }) ? 'boss' : 'fight'
  const left = stock.filter((room) => room.kind === kind && !rooms.includes(room.id)).sort((a, b) => (a.id < b.id ? -1 : 1))
  if (!left.length) throw new Error(`No ${kind} room left`)
  const fresh = orAll(left, ({ id }) => !before.includes(id))
  // What a chest gives would be gone at once in the last room, right before the halt.
  const fitting = isFloorDone({ floor, rooms: [...rooms, ''], before }) ? orAll(fresh, ({ chest }) => !chest) : fresh
  return { floor, rooms: [...rooms, oneOf(chance, fitting).id], before }
}

const maxHealthOf = (sheet: Omit<HeroSheet, 'health'>): number => statsOf(sheet).maxHealth

export const startRun = (seed: number, stock: readonly RoomJson[], purchase: ArmedPurchase, hacksilver = STARTING_HACKSILVER): Run => {
  if (!isWithin(purchase, hacksilver)) throw new Error('This purchase is too dear')
  if (!canUse(purchase.class, purchase.weapon)) throw new Error('This class cannot use this weapon')
  const chance = chanceOf(seed)
  const hero = {
    class: purchase.class,
    attributes: CLASSES[purchase.class].attributes,
    weapon: purchase.weapon,
    equipment: equipmentFrom(purchase),
    items: [],
    shield: 0,
    revivesUsed: 0,
  }
  return {
    version: 6,
    chance,
    ...withNextRoom(chance, { floor: 1, rooms: [], before: [] }, stock),
    reward: 'hacksilver',
    halt: null,
    heroes: [{ ...hero, health: maxHealthOf(hero) }],
    hacksilver: hacksilver - costOf(purchase),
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

// What the room gives is only part of the run once left, so that closing the game never pays twice.
export const heldIn = (run: Run, world: World): number => run.hacksilver + wholeOf(world.hacksilver)

export const giveReward = ({ reward, floor }: Run, world: World): void => {
  if (reward === 'hacksilver') world.hacksilver += rewardOn(floor)
  if (reward !== 'heal') return
  for (const hero of world.heroes) hero.health = healedBy(hero, statsOf(hero).maxHealth * HEAL_SHARE)
}

const chanceFor = ({ chance }: Run, purpose: number): Chance => ({ state: (chance.state ^ purpose) >>> 0 })

// Those a room offers once won, when that is its reward.
export const choicesOf = (run: Run): ItemId[] => (run.reward === 'item' ? drawItems(chanceFor(run, 0x3c6ef372), ITEM_CHOICES) : [])

export const pickItem = (run: Run, world: World, id: ItemId): void => {
  if (!choicesOf(run).includes(id)) throw new Error('This floor item is not offered')
  for (const hero of world.heroes) takeItem(hero, id)
}

export const isChestReached = ({ phase, heroes, isChestOpen }: World, { chest }: Room): boolean =>
  phase === 'cleared' && !isChestOpen && chest !== null && heroes.some((hero) => !hero.isDown && distance(hero, chest) < CHEST.reach)

export const openChest = (run: Run, world: World): ItemId => {
  const [id] = drawItems(chanceFor(run, 0x5be0cd19), 1) as [ItemId]
  world.isChestOpen = true
  for (const hero of world.heroes) takeItem(hero, id)
  return id
}

// The share of doors with a floor item instead of hacksilver, where there may be one.
const ITEM_DOORS = 0.5

// One for each door, null for one that stays shut. A heal is always among them, for whoever needs it.
export const offersOf = ({ floor, rooms, chance }: Run): (DoorOffer | null)[] => {
  if (floor === LAST_FLOOR && rooms.length === ROOMS_PER_FLOOR - 1) return ['boss', null]
  const own = { state: (chance.state ^ 0x51ed270b) >>> 0 }
  // The reward of the last room comes right before the halt, where a floor item would be gone.
  const isItem = rooms.length !== ROOMS_PER_FLOOR - 1 && draw(own) < ITEM_DOORS
  return shuffled(own, [isItem ? 'item' : 'hacksilver', 'heal'])
}

const sheetOf = ({ class: name, health, attributes, weapon, equipment, items, shield, revivesUsed }: Hero): HeroSheet => ({
  class: name,
  health,
  attributes,
  weapon,
  equipment,
  items,
  shield,
  revivesUsed,
})

const rested = (sheet: HeroSheet): HeroSheet => {
  const bare = { ...sheet, items: [], shield: 0 }
  return { ...bare, health: healed(bare, maxHealthOf(bare), HALT.heal) }
}

const haltOf = (run: Run): Run => ({ ...run, halt: { points: HALT.points, offers: offersAt(run, 0, run.heroes[0]!), redraws: 0 } })

// To the next room, or to the halt once the floor is done.
export const goThrough = (run: Run, world: World, offer: DoorOffer, stock: readonly RoomJson[]): Run => {
  const chance = { state: (run.chance.state + 0x6d2b79f5) >>> 0 }
  const heroes = world.heroes.map(sheetOf)
  const next: Run = {
    ...run,
    chance,
    reward: offer === 'boss' ? null : offer,
    hacksilver: heldIn(run, world),
    time: run.time + world.time,
    kills: run.kills + world.kills,
  }
  if (isFloorDone(run)) return haltOf({ ...next, heroes: heroes.map(rested) })
  return { ...next, ...withNextRoom(chance, run, stock), heroes }
}

const strengthened = (sheet: HeroSheet, points: Attributes): HeroSheet => {
  const stronger = { ...sheet, attributes: withPoints(sheet.attributes, points) }
  return { ...stronger, health: sheet.health + maxHealthOf(stronger) - maxHealthOf(sheet) }
}

// For good: nothing takes a point back afterwards.
export const placePoints = (run: Run, points: Attributes): Run => {
  const left = run.halt ? run.halt.points - pointsIn(points) : -1
  if (!run.halt || left < 0 || ATTRIBUTES.some((attribute) => points[attribute] < 0)) throw new Error('These points cannot be placed')
  return { ...run, halt: { ...run.halt, points: left }, heroes: run.heroes.map((sheet) => strengthened(sheet, points)) }
}

export type HealRefusal = 'healthy' | 'poor'

// Null when a full heal can be bought.
export const healRefusalOf = ({ floor, heroes, hacksilver }: Run): HealRefusal | null => {
  // As shown, where health is rounded up.
  if (heroes.every((sheet) => Math.ceil(sheet.health) >= maxHealthOf(sheet))) return 'healthy'
  return hacksilver < healPriceOn(floor) ? 'poor' : null
}

export const buyHeal = (run: Run): Run => {
  if (!run.halt || healRefusalOf(run)) throw new Error('A full heal cannot be bought')
  return {
    ...run,
    hacksilver: run.hacksilver - healPriceOn(run.floor),
    heroes: run.heroes.map((sheet) => ({ ...sheet, health: maxHealthOf(sheet) })),
  }
}

// The only way from a floor to the next.
export const climb = (run: Run, stock: readonly RoomJson[]): Run => {
  if (run.halt?.points !== 0) throw new Error('A floor is only left from its halt, once every point is placed')
  const chance = { ...run.chance }
  return { ...run, ...withNextRoom(chance, { floor: run.floor + 1, rooms: [], before: run.rooms }, stock), chance, halt: null }
}
