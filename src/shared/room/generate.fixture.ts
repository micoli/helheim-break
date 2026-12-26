import { describe, expect, it } from 'vitest'
import { roomProblems } from './check.ts'
import { generateRoom, type RoomSize } from './generate.ts'
import { roomSchema } from './schema.ts'

const SEEDS = 120

export const provesSize = (size: RoomSize) =>
  describe(`rooms generated of size ${size}`, () => {
    it('are sound whatever the seed', { timeout: 60_000 }, () => {
      for (let seed = 0; seed < SEEDS; seed++) {
        const room = generateRoom('room', size, seed)
        expect(roomSchema.safeParse(room).success, `seed ${seed}`).toBe(true)
        expect(roomProblems(room), `seed ${seed}`).toEqual([])
      }
    })

    it('are the same for the same seed', () => {
      expect(generateRoom('room', size, 42)).toEqual(generateRoom('room', size, 42))
      expect(generateRoom('room', size, 42)).not.toEqual(generateRoom('room', size, 43))
    })
  })
