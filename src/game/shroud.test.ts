import { describe, expect, it } from 'vitest'
import { edgesOf } from '../shared/geometry/segment.ts'
import { INSIDE, OUTSIDE, shroudOf } from './shroud.ts'

const FLOOR = [
  { x: 0, y: 0 },
  { x: 10, y: 0 },
  { x: 10, y: 6 },
  { x: 0, y: 6 },
]

describe('the fog around a room', () => {
  const { left, top, width, depth, columns, rows, values } = shroudOf({ floors: [FLOOR], outline: edgesOf(FLOOR) })
  const outAt = (x: number, y: number) => {
    const [column, row] = [Math.floor(((x - left) / width) * columns), Math.floor(((y - top) / depth) * rows)]
    return (values[row * columns + column]! / 255) * (INSIDE + OUTSIDE) - INSIDE
  }

  it('stays out of the middle, and thickens away from the edges', () => {
    expect(outAt(5, 3)).toBe(-INSIDE)
    expect(outAt(5, -2)).toBeCloseTo(2, 0)
    expect(outAt(14, 3)).toBeCloseTo(4, 0)
  })

  it('covers all there is around', () => {
    expect(outAt(left + 0.1, top + 0.1)).toBeCloseTo(OUTSIDE)
    expect([left, top]).toEqual([-OUTSIDE, -OUTSIDE])
  })
})
