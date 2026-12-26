import type { Room } from '../shared/room/compile.ts'
import { fightOf } from '../shared/world/fight.ts'
import { createHero } from '../shared/world/hero.ts'
import { HERO } from '../shared/world/rules.ts'
import { createWorld } from '../shared/world/world.ts'
import { type Outcome, playRoom } from './bot.ts'
import { typicalAttributes } from './typical.ts'

export const TRIED_FLOORS = [1, 5, 10] as const

// How the simulated player fares in a room on a floor, a few fights in a row.
export const tryRoom = (room: Room, floor: number, fights: number): Outcome[] => {
  // A hero seldom enters a room with all their health.
  const sheet = { health: HERO.health, attributes: typicalAttributes(floor) }
  return Array.from({ length: fights }, (_, i) => {
    const chance = { state: i * 7919 + 1 }
    return playRoom(createWorld([createHero(room.entry, sheet)], fightOf(chance, floor, room.json.kind), chance), room)
  })
}
