import { describe, expect, it } from 'vitest'
import { roomProblems } from '../shared/room/check.ts'
import { compileRoom } from '../shared/room/compile.ts'
import { ROOMS } from '../shared/room/rooms.ts'
import type { RoomKind } from '../shared/room/schema.ts'
import { WEAPON_NAMES } from '../shared/world/weapons.ts'
import { tryRoom } from './trial.ts'

const FIGHTS = 4

// Vitest runs files in parallel, not the tests of one: a file may prove one room out of `parts`.
export const provesRooms = (kind: RoomKind, floor: number, part = 1, parts = 1) =>
  describe(`committed ${kind} rooms on floor ${floor}, part ${part} of ${parts}`, () => {
    for (const json of ROOMS.filter((room) => room.kind === kind).filter((_, i) => i % parts === part - 1)) {
      it(`${json.id} is sound and can be won`, { timeout: 60_000 }, () => {
        expect(roomProblems(json)).toEqual([])
        const outcomes = tryRoom(compileRoom(json), floor, FIGHTS)
        expect(outcomes.filter(({ won }) => won).length).toBeGreaterThanOrEqual(FIGHTS / 2)
        for (const name of WEAPON_NAMES)
          expect(
            outcomes.some(({ weapon, won }) => won && weapon === name),
            `won with the ${name}`,
          ).toBe(true)
        // A fight without an end is a bug, a lost one is not.
        expect(Math.max(...outcomes.map(({ seconds }) => seconds))).toBeLessThan(200)
      })
    }
  })
