import { describe, expect, it } from 'vitest'
import { ROOMS } from '../shared/room/rooms.ts'
import { playRun } from './climber.ts'
import { type Loadout, nameOf } from './typical.ts'

// Too few to tell how many are won, which is left to the full trial.
export const provesRuns = (loadout: Loadout, seeds: number[]) =>
  describe(`runs of the simulated player as a ${nameOf(loadout)}`, () => {
    it('go from room to room and through halts, past the first floors, until they are won or lost', { timeout: 180_000 }, () => {
      const climbs = seeds.map((seed) => playRun(seed, loadout, ROOMS))
      for (const { run, won, halts } of climbs) {
        expect(halts.map(({ floor }) => floor)).toEqual(Array.from({ length: run.floor - 1 }, (_, i) => i + 1))
        expect(run.floor).toBeGreaterThan(2)
        if (won) expect(run.floor).toBe(10)
      }
      expect(climbs.some(({ won }) => won)).toBe(true)
    })
  })
