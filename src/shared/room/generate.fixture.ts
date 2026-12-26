import { describe, expect, it } from 'vitest'
import { roomProblems } from './check.ts'
import { generateRoom } from './generate.ts'
import { roomSchema } from './schema.ts'

const SEEDS = 120

export const provesTier = (tier: '1' | '2' | '3') =>
  describe(`rooms generated for tier ${tier}`, () => {
    it('are sound whatever the seed', { timeout: 60_000 }, () => {
      for (let seed = 0; seed < SEEDS; seed++) {
        const room = generateRoom('room', tier, seed)
        expect(roomSchema.safeParse(room).success, `seed ${seed}`).toBe(true)
        expect(roomProblems(room), `seed ${seed}`).toEqual([])
      }
    })

    it('are the same for the same seed', () => {
      expect(generateRoom('room', tier, 42)).toEqual(generateRoom('room', tier, 42))
      expect(generateRoom('room', tier, 42)).not.toEqual(generateRoom('room', tier, 43))
    })
  })
