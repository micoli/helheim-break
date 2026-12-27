import { insideAny } from '../shared/geometry/polygon.ts'
import { distanceToSegment } from '../shared/geometry/segment.ts'
import type { Room } from '../shared/room/compile.ts'

const CELL = 0.4
// How far from the edge of the room distances are told, inside then outside.
export const INSIDE = 1
export const OUTSIDE = 7

export interface Shroud {
  left: number
  top: number
  width: number
  depth: number
  columns: number
  rows: number
  // How far out of the room each place is, from 0 at `INSIDE` to 255 at `OUTSIDE`.
  values: Uint8Array<ArrayBuffer>
}

export const shroudOf = ({ outline, floors }: Pick<Room, 'outline' | 'floors'>): Shroud => {
  const corners = floors.flat()
  const [xs, ys] = [corners.map(({ x }) => x), corners.map(({ y }) => y)]
  const [left, top] = [Math.min(...xs) - OUTSIDE, Math.min(...ys) - OUTSIDE]
  const columns = Math.ceil((Math.max(...xs) + OUTSIDE - left) / CELL)
  const rows = Math.ceil((Math.max(...ys) + OUTSIDE - top) / CELL)
  const values = new Uint8Array(columns * rows)
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const at = { x: left + (column + 0.5) * CELL, y: top + (row + 0.5) * CELL }
      const gap = Math.min(...outline.map((edge) => distanceToSegment(edge, at)))
      const out = insideAny(floors, at) ? -gap : gap
      const share = (out + INSIDE) / (INSIDE + OUTSIDE)
      values[row * columns + column] = Math.round(255 * Math.max(0, Math.min(1, share)))
    }
  }
  return { left, top, width: columns * CELL, depth: rows * CELL, columns, rows, values }
}
