import { describe, expect, it } from 'vitest'
import { roomProblems } from './check.ts'
import { generateRoom } from './generate.ts'
import { roomSchema } from './schema.ts'

const SEEDS = 120

export const provesSeeds = (first: number) =>
  describe(`rooms generated from seed ${first}`, () => {
    it('are sound whatever the seed', { timeout: 60_000 }, () => {
      for (let seed = first; seed < first + SEEDS; seed++) {
        const room = generateRoom('room', seed)
        expect(roomSchema.safeParse(room).success, `seed ${seed}`).toBe(true)
        expect(roomProblems(room), `seed ${seed}`).toEqual([])
      }
    })

    it('are the same for the same seed', () => {
      expect(generateRoom('room', first + 42)).toEqual(generateRoom('room', first + 42))
      expect(generateRoom('room', first + 42)).not.toEqual(generateRoom('room', first + 43))
    })
  })
