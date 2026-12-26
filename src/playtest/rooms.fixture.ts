import { describe, expect, it } from 'vitest'
import { roomProblems } from '../shared/room/check.ts'
import { compileRoom } from '../shared/room/compile.ts'
import { ROOMS } from '../shared/room/rooms.ts'
import type { RoomKind } from '../shared/room/schema.ts'
import { problemsOfFights } from './goals.ts'
import { type Trial, tryWeapons } from './trial.ts'

// Rooms go from the smallest to the largest: one out of `every` covers all sizes. Vitest runs files in parallel, not the tests of one.
export const provesRooms = (kind: RoomKind, floor: number, every = 1, from = 0, rounds = 1) =>
  describe(`committed ${kind} rooms on floor ${floor}, one out of ${every} from ${from}`, () => {
    const trials: Trial[] = []
    for (const json of ROOMS.filter((room) => room.kind === kind).filter((_, i) => i % every === from)) {
      it(`${json.id} is sound and can be won with each weapon`, { timeout: 60_000 }, () => {
        expect(roomProblems(json)).toEqual([])
        for (let round = 0; round < rounds; round++) trials.push(...tryWeapons(compileRoom(json), floor, round))
      })
    }
    it('last as long as they should', () => expect(problemsOfFights(trials)).toEqual([]))
  })
