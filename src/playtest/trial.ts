import type { Room } from '../shared/room/compile.ts'
import { figuresOf } from '../shared/world/attributes.ts'
import { fightOf } from '../shared/world/fight.ts'
import { createHero } from '../shared/world/hero.ts'
import { WEAPON_NAMES, WEAPONS, type WeaponName } from '../shared/world/weapons.ts'
import { createWorld } from '../shared/world/world.ts'
import { type Outcome, playRoom } from './bot.ts'
import { typicalSheet } from './typical.ts'

export const TRIED_FLOORS = [1, 5, 10] as const

export interface Trial extends Outcome {
  room: string
  floor: number
  weapon: WeaponName
  // The share of their health the hero lost.
  lost: number
}

const TRIES = 2

const seedOf = (id: string, floor: number, turn: number): number =>
  [...id].reduce((seed, letter) => (seed * 31 + letter.charCodeAt(0)) >>> 0, floor * 7919 + turn)

// How the simulated player fares in a room on a floor. The same turn gives the same waves whatever the weapon.
export const tryFight = (room: Room, floor: number, weapon: WeaponName, turn = 0): Trial => {
  const { id, kind } = room.json
  const chance = { state: seedOf(id, floor, turn) }
  const sheet = typicalSheet(floor, weapon)
  const outcome = playRoom(createWorld([createHero(room.entry, sheet)], fightOf(chance, floor, kind), chance), room)
  const { maxHealth } = figuresOf(sheet.attributes, WEAPONS[weapon].attribute)
  return { room: id, floor, weapon, ...outcome, lost: (sheet.health - outcome.health) / maxHealth }
}

// With each weapon, a second fight being given to a lost one.
export const tryWeapons = (room: Room, floor: number, round = 0): Trial[] =>
  WEAPON_NAMES.flatMap((weapon) => {
    const trials: Trial[] = []
    while (trials.length < TRIES && !trials.some(({ won }) => won))
      trials.push(tryFight(room, floor, weapon, round * TRIES + trials.length))
    return trials
  })

// A few fights in a row, with each weapon in turn.
export const tryRoom = (room: Room, floor: number, fights: number): Trial[] =>
  Array.from({ length: fights }, (_, i) =>
    tryFight(room, floor, WEAPON_NAMES[i % WEAPON_NAMES.length]!, Math.floor(i / WEAPON_NAMES.length)),
  )
