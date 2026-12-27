import type { Room } from '../shared/room/compile.ts'
import { STRETCH } from '../shared/world/bosses.ts'
import type { EffectId } from '../shared/world/effects.ts'
import type { Equipment } from '../shared/world/equipment.ts'
import { fightOf } from '../shared/world/fight.ts'
import { createHero } from '../shared/world/hero.ts'
import { statsOf } from '../shared/world/stats.ts'
import { createWorld } from '../shared/world/world.ts'
import { type Outcome, playRoom } from './bot.ts'
import { LOADOUTS, type Loadout, typicalEquipment, typicalSheet } from './typical.ts'

// The first floor of a stretch, the one halfway and the last.
export const triedFloorsOf = (stretch: number): number[] => [1, 5, 10].map((floor) => (stretch - 1) * STRETCH + floor)

export interface Trial extends Outcome, Loadout {
  room: string
  floor: number
  // The share of their health the hero lost.
  lost: number
}

const TRIES = 4

const seedOf = (id: string, floor: number, turn: number): number =>
  [...id].reduce((seed, letter) => (seed * 31 + letter.charCodeAt(0)) >>> 0, floor * 7919 + turn)

// How the simulated player fares in a room on a floor. The same turn gives the same waves and effects whatever the class and weapon.
export const tryFight = (room: Room, floor: number, loadout: Loadout, turn = 0, equipment?: Equipment): Trial => {
  const { id, kind } = room.json
  const seed = seedOf(id, floor, turn)
  const chance = { state: seed }
  const sheet = typicalSheet(floor, loadout, equipment ?? typicalEquipment(floor, seed))
  const outcome = playRoom(createWorld([createHero(room.entry, sheet)], fightOf(chance, floor, kind), chance), room)
  const { maxHealth } = statsOf(sheet)
  return { room: id, floor, ...loadout, ...outcome, lost: (sheet.health - outcome.health) / maxHealth }
}

export interface KitTrial extends Trial {
  // Null for the usual mix of the floor.
  kit: readonly EffectId[] | null
}
export const KIT_FLOOR = 8

// With the pieces of the floor, but no other effect than those of the kit.
export const tryKit = (room: Room, loadout: Loadout, kit: readonly EffectId[] | null): KitTrial => ({
  ...tryFight(room, KIT_FLOOR, loadout, 0, kit ? typicalEquipment(KIT_FLOOR, 0, kit) : undefined),
  kit,
})

// With each class and weapon given, other fights being given to a lost one.
export const tryLoadouts = (room: Room, floor: number, round = 0, loadouts = LOADOUTS): Trial[] =>
  loadouts.flatMap((loadout) => {
    const trials: Trial[] = []
    while (trials.length < TRIES && !trials.some(({ won }) => won))
      trials.push(tryFight(room, floor, loadout, round * TRIES + trials.length))
    return trials
  })

// A few fights in a row, with each class and weapon in turn.
export const tryRoom = (room: Room, floor: number, fights: number, loadouts = LOADOUTS): Trial[] =>
  Array.from({ length: fights }, (_, i) => tryFight(room, floor, loadouts[i % loadouts.length]!, Math.floor(i / loadouts.length)))
