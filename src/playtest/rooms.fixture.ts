import { describe, expect, it } from 'vitest'
import { roomProblems } from '../shared/room/check.ts'
import { compileRoom } from '../shared/room/compile.ts'
import { ROOMS } from '../shared/room/rooms.ts'
import type { RoomKind } from '../shared/room/schema.ts'
import { tryRoom } from './trial.ts'

const FIGHTS = 4

export const provesRooms = (kind: RoomKind, floor: number) =>
  describe(`committed ${kind} rooms on floor ${floor}`, () => {
    for (const json of ROOMS.filter((room) => room.kind === kind)) {
      it(`${json.id} is sound and can be won`, { timeout: 60_000 }, () => {
        expect(roomProblems(json)).toEqual([])
        const outcomes = tryRoom(compileRoom(json), floor, FIGHTS)
        expect(outcomes.filter(({ won }) => won).length).toBeGreaterThanOrEqual(FIGHTS / 2)
        // A fight without an end is a bug, a lost one is not.
        expect(Math.max(...outcomes.map(({ seconds }) => seconds))).toBeLessThan(200)
      })
    }
  })
