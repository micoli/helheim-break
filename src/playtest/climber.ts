import { compileRoom } from '../shared/room/compile.ts'
import type { RoomJson } from '../shared/room/schema.ts'
import { ATTRIBUTES, type Attributes, figuresOf } from '../shared/world/attributes.ts'
import { healPriceOn } from '../shared/world/hacksilver.ts'
import {
  buyHeal,
  climb,
  type DoorOffer,
  enterRoom,
  giveReward,
  goThrough,
  healRefusalOf,
  isLastRoom,
  offersOf,
  placePoints,
  type Run,
  startRun,
} from '../shared/world/run.ts'
import type { HeroSheet } from '../shared/world/state.ts'
import { WEAPONS } from '../shared/world/weapons.ts'
import { playRoom } from './bot.ts'
import { type Loadout, typicalAttributes } from './typical.ts'

// Below this share of their health, a hero takes the heal of a door, or buys one.
const HURT = { door: 0.7, halt: 0.85 }

export interface Climb extends Loadout {
  // As it was on entering the last room played.
  run: Run
  won: boolean
  // The share of doors that offered hacksilver, among those taken.
  silverDoors: number
  halts: { floor: number; held: number; canAfford: boolean; bought: boolean; price: number }[]
}

const shareOf = ({ health, attributes, weapon }: HeroSheet): number => health / figuresOf(attributes, WEAPONS[weapon].attribute).maxHealth

const pointsAfter = (floor: number, loadout: Loadout): Attributes => {
  const [before, after] = [typicalAttributes(floor, loadout), typicalAttributes(floor + 1, loadout)]
  return Object.fromEntries(ATTRIBUTES.map((attribute) => [attribute, after[attribute] - before[attribute]])) as Attributes
}

const choose = (offers: (DoorOffer | null)[], share: number): DoorOffer => {
  const wanted = share < HURT.door ? 'heal' : 'hacksilver'
  return offers.find((offer) => offer === wanted) ?? offers.find((offer) => offer !== null)!
}

// A whole run of the simulated player, through the very steps of the game.
export const playRun = (seed: number, loadout: Loadout, stock: readonly RoomJson[]): Climb => {
  let run = startRun(seed, stock, loadout)
  const taken: DoorOffer[] = []
  const halts: Climb['halts'] = []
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
    if (isLastRoom(run)) return end(true)
    giveReward(run, world)
    const offer = choose(offersOf(run), shareOf(world.heroes[0]!))
    taken.push(offer)
    run = goThrough(run, world, offer, stock)
    if (!run.halt) continue
    run = placePoints(run, pointsAfter(run.floor, loadout))
    const refusal = healRefusalOf(run)
    const bought = !refusal && shareOf(run.heroes[0]!) < HURT.halt
    halts.push({ floor: run.floor, held: run.hacksilver, canAfford: refusal !== 'poor', bought, price: healPriceOn(run.floor) })
    if (bought) run = buyHeal(run)
    run = climb(run, stock)
  }
}
