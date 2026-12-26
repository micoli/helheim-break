import type { Room } from '../shared/room/compile.ts'
import { fightOf } from '../shared/world/fight.ts'
import { createHero } from '../shared/world/hero.ts'
import { HERO } from '../shared/world/rules.ts'
import { statsOf, type UpgradeId } from '../shared/world/upgrades.ts'
import { createWorld } from '../shared/world/world.ts'
import { type Outcome, playRoom } from './bot.ts'

export const TRIED_FLOORS = [1, 5, 10] as const

// What a hero usually gathers, one every two floors.
const GATHERED: readonly UpgradeId[] = ['sharp', 'vigour', 'wide', 'swift', 'double']

// How the simulated player fares in a room on a floor, a few fights in a row.
export const tryRoom = (room: Room, floor: number, fights: number): Outcome[] => {
  const upgrades = GATHERED.slice(0, Math.floor(floor / 2))
  const health = Math.min(HERO.health, statsOf(upgrades).maxHealth)
  return Array.from({ length: fights }, (_, i) => {
    const chance = { state: i * 7919 + 1 }
    return playRoom(createWorld([createHero(room.entry, health, upgrades, 0)], fightOf(chance, floor, room.json.kind), chance), room)
  })
}
