import { describe, expect, it } from 'vitest'
import { roomProblems } from '../shared/room/check.ts'
import { compileRoom } from '../shared/room/compile.ts'
import { ROOMS } from '../shared/room/rooms.ts'
import type { RoomKind } from '../shared/room/schema.ts'
import { UNLOCK_IDS, weaponsOf } from '../shared/world/unlocks.ts'
import { problemsOfFights } from './goals.ts'
import { type Trial, triedFloorsOf, tryLoadouts } from './trial.ts'
import { LOADOUTS } from './typical.ts'

// Rooms go from the smallest to the largest: one out of `every` covers all sizes. Vitest runs files in parallel, not the tests of one.
// Each class takes its weapons by turns from a part to the next; the full trial tries them all.
export const provesRooms = (kind: RoomKind, floor: number, every = 1, from = 0, rounds = 1) =>
  describe(`committed ${kind} rooms on floor ${floor}, one out of ${every} from ${from}`, () => {
    const trials: Trial[] = []
    const loadouts =
      every > 1 ? LOADOUTS.filter(({ class: name, weapon }) => weaponsOf(name, UNLOCK_IDS).indexOf(weapon) === from % 2) : LOADOUTS
    for (const json of ROOMS.filter((room) => room.kind === kind).filter((_, i) => i % every === from)) {
      it(`${json.id} is sound and can be won by each class`, { timeout: 60_000 }, () => {
        expect(roomProblems(json)).toEqual([])
        for (let round = 0; round < rounds; round++) trials.push(...tryLoadouts(compileRoom(json), floor, round, loadouts))
      })
    }
    it('last as long as they should', () => expect(problemsOfFights(trials, kind === 'boss')).toEqual([]))
  })

// One room out of so many, since the rooms themselves are all tried on the floors of the first stretch.
const SAMPLE = 10

export const provesStretch = (stretch: number) => {
  const floors = triedFloorsOf(stretch)
  floors.forEach((floor, i) => provesRooms('fight', floor, SAMPLE, (stretch * 3 + i) % SAMPLE))
  provesRooms('boss', floors.at(-1)!, 1, 0, 5)
}
