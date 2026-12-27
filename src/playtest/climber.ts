import { compileRoom } from '../shared/room/compile.ts'
import type { RoomJson } from '../shared/room/schema.ts'
import { ATTRIBUTES, type Attributes } from '../shared/world/attributes.ts'
import type { Equipment } from '../shared/world/equipment.ts'
import { firstFloorOf } from '../shared/world/gates.ts'
import { healPriceOn } from '../shared/world/hacksilver.ts'
import {
  buyHeal,
  choicesOf,
  climb,
  type DoorOffer,
  enterRoom,
  giveReward,
  goThrough,
  healRefusalOf,
  isBossRoom,
  offersOf,
  openChest,
  pickItem,
  placePoints,
  type Run,
  startRun,
} from '../shared/world/run.ts'
import type { HeroSheet } from '../shared/world/state.ts'
import { statsOf } from '../shared/world/stats.ts'
import { playRoom } from './bot.ts'
import { spend } from './buyer.ts'
import { type Loadout, purchaseOf, typicalAttributes, unlocksFor } from './typical.ts'

// Below this share of their health, a hero takes the heal of a door, or buys one.
const HURT = { door: 0.7, halt: 0.7 }

export interface Climb extends Loadout {
  // As it was on entering the last room played.
  run: Run
  won: boolean
  // The share of doors that offered hacksilver, among those taken.
  silverDoors: number
  // `spent` is what went into equipment before the halt.
  halts: { floor: number; held: number; spent: number; bought: boolean; price: number; deals: number; worn: Equipment }[]
}

const shareOf = (sheet: HeroSheet): number => sheet.health / statsOf(sheet).maxHealth

const pointsAfter = (floor: number, loadout: Loadout): Attributes => {
  const [before, after] = [typicalAttributes(floor, loadout), typicalAttributes(floor + 1, loadout)]
  return Object.fromEntries(ATTRIBUTES.map((attribute) => [attribute, after[attribute] - before[attribute]])) as Attributes
}

const choose = (offers: (DoorOffer | null)[], share: number): DoorOffer => {
  const isHurt = share < HURT.door
  return offers.find((offer) => offer !== null && (offer === 'heal') === isHurt) ?? offers.find((offer) => offer !== null)!
}

// Those of all the floors skipped, as someone who climbed there would have placed them.
const pointsBefore = (stretch: number, loadout: Loadout): Attributes => {
  const [before, after] = [typicalAttributes(1, loadout), typicalAttributes(firstFloorOf(stretch), loadout)]
  return Object.fromEntries(ATTRIBUTES.map((attribute) => [attribute, after[attribute] - before[attribute]])) as Attributes
}

const passGate = (run: Run, stretch: number, loadout: Loadout, stock: readonly RoomJson[]): Run =>
  climb(spend(placePoints(run, pointsBefore(stretch, loadout))).run, stock)

// The whole climb of a stretch by the simulated player, through the very steps of the game: from its gate, until its boss is beaten.
export const playRun = (seed: number, loadout: Loadout, stock: readonly RoomJson[], stretch = 1): Climb => {
  let run = startRun(seed, stock, purchaseOf(loadout), { unlocks: unlocksFor(loadout), stretch })
  if (run.halt) run = passGate(run, stretch, loadout, stock)
  const taken: DoorOffer[] = []
  const halts: Climb['halts'] = []
  let spent = 0
  const end = (won: boolean): Climb => ({
    ...loadout,
    run,
    won,
    silverDoors: taken.filter((offer) => offer === 'hacksilver').length / Math.max(1, taken.length),
    halts,
  })
  while (true) {
    const room = compileRoom(stock.find(({ id }) => id === run.rooms.at(-1))!)
    const world = enterRoom(run, room)
    if (!playRoom(world, room).won) return end(false)
    if (isBossRoom(run)) return end(true)
    giveReward(run, world)
    // Without knowing which is best: they come in a random order.
    const [item] = choicesOf(run)
    if (item) pickItem(run, world, item)
    if (room.chest) openChest(run, world)
    const offer = choose(offersOf(run), shareOf(world.heroes[0]!))
    taken.push(offer)
    run = goThrough(run, world, offer, stock)
    if (!run.halt) continue
    run = placePoints(run, pointsAfter(run.floor, loadout))
    const refusal = healRefusalOf(run)
    const bought = !refusal && shareOf(run.heroes[0]!) < HURT.halt
    const { floor, hacksilver: held } = run
    if (bought) run = buyHeal(run)
    const before = run.hacksilver
    const { run: equipped, deals } = spend(run)
    halts.push({ floor, held, spent, bought, price: healPriceOn(floor), deals, worn: equipped.heroes[0]!.equipment })
    spent += before - equipped.hacksilver
    run = equipped
    run = climb(run, stock)
  }
}
