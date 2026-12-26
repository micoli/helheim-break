import type { Room } from '../shared/room/compile.ts'
import { fightOf } from '../shared/world/fight.ts'
import { createHero } from '../shared/world/hero.ts'
import { WEAPON_NAMES, type WeaponName } from '../shared/world/weapons.ts'
import { createWorld } from '../shared/world/world.ts'
import { type Outcome, playRoom } from './bot.ts'
import { typicalSheet } from './typical.ts'

export const TRIED_FLOORS = [1, 5, 10] as const

export interface Trial extends Outcome {
  weapon: WeaponName
}

// How the simulated player fares in a room on a floor, a few fights in a row, with each weapon in turn.
export const tryRoom = (room: Room, floor: number, fights: number, weapons: readonly WeaponName[] = WEAPON_NAMES): Trial[] =>
  Array.from({ length: fights }, (_, i) => {
    const chance = { state: i * 7919 + 1 }
    const weapon = weapons[i % weapons.length]!
    const hero = createHero(room.entry, typicalSheet(floor, weapon))
    return { weapon, ...playRoom(createWorld([hero], fightOf(chance, floor, room.json.kind), chance), room) }
  })
