import type { Point } from '../geometry/polygon.ts'
import { isFree, type Space } from './compile.ts'
import { Heap } from './heap.ts'

export const CELL = 0.5
// Room for the widest of the common enemies.
export const CLEARANCE = 0.6

export interface Grid {
  left: number
  top: number
  columns: number
  rows: number
  // Only the cells that can be reached from the entry.
  walkable: Uint8Array
  // The share of free ground that cannot.
  cutOff: number
  // The way to each cell already asked for: a cache, never part of the state.
  fields: Map<number, Float32Array>
}

const MAX_FIELDS = 300
const NEIGHBOURS = [-1, 0, 1].flatMap((dx) => [-1, 0, 1].filter((dy) => dx || dy).map((dy) => ({ dx, dy, cost: Math.hypot(dx, dy) })))

export const createGrid = (space: Space): Grid => {
  const points = space.floors.flat()
  const left = Math.min(...points.map(({ x }) => x))
  const top = Math.min(...points.map(({ y }) => y))
  const columns = Math.ceil((Math.max(...points.map(({ x }) => x)) - left) / CELL)
  const rows = Math.ceil((Math.max(...points.map(({ y }) => y)) - top) / CELL)
  const grid: Grid = { left, top, columns, rows, walkable: new Uint8Array(columns * rows), cutOff: 0, fields: new Map() }
  for (let cell = 0; cell < columns * rows; cell++) grid.walkable[cell] = isFree(space, centreOf(grid, cell), CLEARANCE) ? 1 : 0
  dropPockets(grid, space.entry)
  return grid
}

// Someone standing in a pocket is then sought from the closest cell in reach.
const dropPockets = (grid: Grid, entry: Point): void => {
  const start = cellAt(grid, entry)
  if (start === null) return
  const field = fieldTo(grid, start)
  let [free, dropped] = [0, 0]
  grid.walkable.forEach((is, cell) => {
    if (!is) return
    free++
    if (field[cell] !== Infinity) return
    dropped++
    grid.walkable[cell] = 0
  })
  grid.cutOff = dropped / free
}

export const centreOf = ({ left, top, columns }: Grid, cell: number): Point => ({
  x: left + ((cell % columns) + 0.5) * CELL,
  y: top + (Math.floor(cell / columns) + 0.5) * CELL,
})

const NEARBY = 3

// The closest walkable cell, sought nearby first.
export const cellAt = (grid: Grid, point: Point, reach = NEARBY): number | null => {
  const { x, y } = point
  const [column, row] = [Math.floor((x - grid.left) / CELL), Math.floor((y - grid.top) / CELL)]
  let best: number | null = null
  let closest = Infinity
  for (let r = Math.max(0, row - reach); r <= Math.min(grid.rows - 1, row + reach); r++) {
    for (let c = Math.max(0, column - reach); c <= Math.min(grid.columns - 1, column + reach); c++) {
      const cell = r * grid.columns + c
      if (!grid.walkable[cell]) continue
      const gap = Math.hypot(grid.left + (c + 0.5) * CELL - x, grid.top + (r + 0.5) * CELL - y)
      if (gap >= closest) continue
      closest = gap
      best = cell
    }
  }
  return best === null && reach === NEARBY ? cellAt(grid, point, Math.max(grid.columns, grid.rows)) : best
}

// Visited rather than listed: the way is sought again each time a hero changes cell.
const visitNeighbours = (grid: Grid, cell: number, visit: (next: number, cost: number) => void): void => {
  const { columns, rows, walkable } = grid
  const column = cell % columns
  const row = (cell - column) / columns
  for (let i = 0; i < NEIGHBOURS.length; i++) {
    const { dx, dy, cost } = NEIGHBOURS[i]!
    const c = column + dx
    const r = row + dy
    if (c < 0 || r < 0 || c >= columns || r >= rows) continue
    const next = r * columns + c
    if (!walkable[next]) continue
    if (dx && dy && !(walkable[row * columns + c] && walkable[r * columns + column])) continue
    visit(next, cost)
  }
}

// How far each cell is from `target`, Infinity when it cannot be reached.
export const fieldTo = (grid: Grid, target: number): Float32Array => {
  const known = grid.fields.get(target)
  if (known) return known
  const field = new Float32Array(grid.walkable.length).fill(Infinity)
  const open = new Heap()
  field[target] = 0
  open.push(target, 0)
  for (let cell = open.pop(); cell !== undefined; cell = open.pop()) {
    const gone = field[cell]!
    visitNeighbours(grid, cell, (next, step) => {
      const cost = gone + step
      if (cost >= field[next]! - 1e-4) return
      field[next] = cost
      open.push(next, cost)
    })
  }
  if (grid.fields.size >= MAX_FIELDS) grid.fields.clear()
  grid.fields.set(target, field)
  return field
}

// Where to head next on the way to a point, null when there is no way.
export const nextOnTheWay = (grid: Grid, from: Point, to: Point): Point | null => {
  const [start, target] = [cellAt(grid, from), cellAt(grid, to)]
  if (start === null || target === null) return null
  const field = fieldTo(grid, target)
  if (field[start] === Infinity) return null
  let best = start
  visitNeighbours(grid, start, (cell) => {
    if (field[cell]! < field[best]!) best = cell
  })
  return best === start ? to : centreOf(grid, best)
}
