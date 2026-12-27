import { describe, expect, it } from 'vitest'
import { roomProblems } from '../shared/room/check.ts'
import { generateRoom } from '../shared/room/generate.ts'
import type { RoomJson } from '../shared/room/schema.ts'
import { canRemove, doorNear, drawn, move, placed, remove, toggleCorner, turned } from './edits.ts'
import { pick } from './elements.ts'

const SQUARE: RoomJson = {
  ...generateRoom('square', 1),
  floors: [
    [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
    ],
  ],
  pits: [],
  blocks: [],
  props: [],
  chest: null,
  doors: [],
  spawns: [[2, 2]],
  entry: [8, 8],
}

describe('editing a room', () => {
  it('puts a door on the closest wall and keeps it there when dragged', () => {
    expect(doorNear(SQUARE, { x: 5, y: 1 })).toEqual({ from: [3.8, 0], to: [6.2, 0] })
    // Never past the end of the wall.
    expect(doorNear(SQUARE, { x: 0.6, y: 0.1 })).toEqual({ from: [0, 0], to: [2.4, 0] })
    const { json, selection } = placed(SQUARE, 'door', { x: 5, y: 1 }, 'crate')!
    expect(move(json, selection!, 5, 5).doors[0]!.from[0]).toBe(10)
  })

  it('moves a whole shape or one of its corners', () => {
    const { json, selection } = drawn(SQUARE, 'block', { x: 3, y: 3 }, { x: 5, y: 4 })!
    expect(move(json, selection!, 1, 0).blocks[0]![0]).toEqual([4, 3])
    expect(move(json, selection!, 1, 0, 0).blocks[0]).toEqual([[4, 3], [5, 3], [5, 4], [3, 4]]) // biome-ignore format: corners
  })

  it('adds a corner to an edge and takes it away again', () => {
    const floor = { list: 'floors' as const, index: 0 }
    const more = toggleCorner(SQUARE, floor, { x: 5, y: 0 })
    expect(more.floors[0]).toHaveLength(5)
    expect(toggleCorner(more, floor, { x: 5, y: 0 }).floors[0]).toHaveLength(4)
  })

  it('picks what lies on top, and floors by their border only', () => {
    const { json } = placed(SQUARE, 'prop', { x: 5, y: 5 }, 'crate')!
    expect(pick(json, { x: 5, y: 5 })).toEqual({ list: 'props', index: 0 })
    expect(pick(json, { x: 5, y: 7 })).toBeNull()
    expect(pick(json, { x: 5, y: 0.1 })).toEqual({ list: 'floors', index: 0 })
  })

  it('keeps one chest at most, to move, turn and take away', () => {
    const { json } = placed(SQUARE, 'chest', { x: 5, y: 5 }, 'crate')!
    const chest = { list: 'chest' as const, index: 0 }
    expect(pick(json, { x: 5, y: 5 })).toEqual(chest)
    expect(placed(json, 'chest', { x: 3, y: 5 }, 'crate')!.json.chest!.at).toEqual([3, 5])
    expect(move(json, chest, 1, 0).chest!.at).toEqual([6, 5])
    expect(turned(json, chest, 1).chest!.turn).toBe(1)
    expect(remove(json, chest).chest).toBeNull()
  })

  it('keeps the last floor, the last spawn and the entry', () => {
    for (const list of ['floors', 'spawns', 'entry'] as const) {
      expect(canRemove(SQUARE, { list, index: 0 })).toBe(false)
      expect(remove(SQUARE, { list, index: 0 })).toBe(SQUARE)
    }
  })

  it('tells what keeps a room from being played', () => {
    expect(roomProblems(SQUARE)).toEqual(['needs 2 doors, has 0'])
    const split = drawn(SQUARE, 'pit', { x: 0, y: 4 }, { x: 10, y: 6 })!.json
    expect(roomProblems(split)).toContain('a part of the room is out of reach')
  })
})
