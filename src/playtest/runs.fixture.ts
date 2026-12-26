import { describe, expect, it } from 'vitest'
import { ROOMS } from '../shared/room/rooms.ts'
import type { WeaponName } from '../shared/world/weapons.ts'
import { playRun } from './climber.ts'

// Too few to tell how many are won, which is left to the full trial.
export const provesRuns = (weapon: WeaponName, seeds: number[]) =>
  describe(`runs of the simulated player with the ${weapon}`, () => {
    it('go from room to room and through halts, past the first floors, until they are won or lost', { timeout: 180_000 }, () => {
      const climbs = seeds.map((seed) => playRun(seed, weapon, ROOMS))
      for (const { run, won, halts } of climbs) {
        expect(halts.map(({ floor }) => floor)).toEqual(Array.from({ length: run.floor - 1 }, (_, i) => i + 1))
        expect(run.floor).toBeGreaterThan(2)
        if (won) expect(run.floor).toBe(10)
      }
      expect(climbs.some(({ won }) => won)).toBe(true)
    })
  })
