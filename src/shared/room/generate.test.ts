import { describe, expect, it } from 'vitest'
import { areaOfRoom, pointOf } from './compile.ts'
import { areaFrom, generateRoom, ROOM_AREA } from './generate.ts'

const SEEDS = Array.from({ length: 60 }, (_, i) => i)

describe('the size of a generated room', () => {
  it('is drawn between the usual one and twice its area', () => {
    expect(ROOM_AREA.most).toBe(ROOM_AREA.least * 2)
    const areas = Array.from({ length: 1000 }, (_, seed) => areaFrom(seed))
    expect(Math.min(...areas)).toBeGreaterThanOrEqual(ROOM_AREA.least)
    expect(Math.max(...areas)).toBeLessThan(ROOM_AREA.most)
    for (const third of [0, 1, 2]) {
      const isIn = (area: number) => Math.floor(((area - ROOM_AREA.least) / ROOM_AREA.least) * 3) === third
      expect(areas.filter(isIn).length).toBeGreaterThan(280)
    }
  })

  it('is that of its ground, lobes included', { timeout: 60_000 }, () => {
    for (const seed of SEEDS)
      expect(Math.abs(areaOfRoom(generateRoom('room', seed)) / areaFrom(seed) - 1), `seed ${seed}`).toBeLessThan(0.02)
  })

  it('comes with various proportions', { timeout: 60_000 }, () => {
    const ratios = SEEDS.map((seed) => {
      const points = generateRoom('room', seed).floors[0]!.map(pointOf)
      const [xs, ys] = [points.map(({ x }) => x), points.map(({ y }) => y)]
      return (Math.max(...xs) - Math.min(...xs)) / (Math.max(...ys) - Math.min(...ys))
    })
    expect(Math.min(...ratios)).toBeLessThan(0.8)
    expect(Math.max(...ratios)).toBeGreaterThan(1.25)
  })
})
