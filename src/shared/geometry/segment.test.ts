import { describe, expect, it } from 'vitest'
import type { Point } from './polygon.ts'
import { areaOfUnion } from './segment.ts'

const square = (x: number, y: number, side: number): Point[] => [
  { x, y },
  { x: x + side, y },
  { x: x + side, y: y + side },
  { x, y: y + side },
]

describe('the area of a union', () => {
  it('counts once what several polygons cover', () => {
    expect(areaOfUnion([square(0, 0, 4)])).toBeCloseTo(16)
    expect(areaOfUnion([square(0, 0, 4), square(2, 2, 4)])).toBeCloseTo(28)
    expect(areaOfUnion([square(0, 0, 4), square(1, 1, 2)])).toBeCloseTo(16)
    expect(areaOfUnion([square(0, 0, 4), square(10, 0, 1)])).toBeCloseTo(17)
  })

  it('is right for slanted sides, whichever way they turn', () => {
    const diamond = [
      { x: 0, y: -3 },
      { x: 3, y: 0 },
      { x: 0, y: 3 },
      { x: -3, y: 0 },
    ]
    expect(areaOfUnion([diamond])).toBeCloseTo(18)
    expect(areaOfUnion([[...diamond].reverse(), square(0, -3, 6)])).toBeCloseTo(36 + 9)
  })
})
