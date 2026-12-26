import { describe, expect, it } from 'vitest'
import { roomProblems } from '../shared/room/check.ts'
import { compileRoom } from '../shared/room/compile.ts'
import { ROOMS } from '../shared/room/rooms.ts'
import type { Tier } from '../shared/room/schema.ts'
import { tryRoom } from './trial.ts'

const FIGHTS = 4

export const provesRooms = (tier: Tier) =>
  describe(`committed rooms of tier ${tier}`, () => {
    for (const json of ROOMS.filter((room) => room.tier === tier)) {
      it(`${json.id} is sound and can be won`, { timeout: 60_000 }, () => {
        expect(roomProblems(json)).toEqual([])
        const outcomes = tryRoom(compileRoom(json), FIGHTS)
        expect(outcomes.filter(({ won }) => won).length).toBeGreaterThanOrEqual(FIGHTS / 2)
        // A fight without an end is a bug, a lost one is not.
        expect(Math.max(...outcomes.map(({ seconds }) => seconds))).toBeLessThan(200)
      })
    }
  })
