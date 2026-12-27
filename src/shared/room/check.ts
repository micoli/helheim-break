import { distance, insidePolygon, type Point, polygonProblem } from '../geometry/polygon.ts'
import { runsAlong } from '../geometry/segment.ts'
import { CHEST } from './catalog.ts'
import { chestFootprint, compileRoom, isFree, isGround, type Room, spaceOf } from './compile.ts'
import { CELL, cellAt, centreOf } from './grid.ts'
import type { RoomJson } from './schema.ts'

const DOOR = { narrowest: 1.6, clear: 1 }
const HERO_ROOM = 0.6
const SPAWN_ROOM = 0.6
const SPAWN_GAP = 4
// Corners no body fits in do not matter, whole parts out of reach do.
const MOST_CUT_OFF = 0.05

const isReached = ({ grid }: Room, point: Point): boolean => {
  const cell = cellAt(grid, point)
  return cell !== null && distance(centreOf(grid, cell), point) < CELL * 1.5
}

const shapeProblems = ({ floors, pits, blocks }: RoomJson): string[] =>
  Object.entries({ floor: floors, pit: pits, block: blocks }).flatMap(([name, polygons]) =>
    polygons.flatMap((places, i) => {
      const problem = polygonProblem(places.map(([x, y]) => ({ x, y })))
      return problem ? [`${name} ${i + 1} ${problem}`] : []
    }),
  )

const doorProblems = (room: Room): string[] => {
  const { doors, outline, json } = room
  const wanted = json.kind === 'boss' ? 0 : 2
  const problems = doors.length === wanted ? [] : [`needs ${wanted} doors, has ${doors.length}`]
  doors.forEach((door, i) => {
    const name = `door ${i + 1}`
    if (distance(door.a, door.b) < DOOR.narrowest) problems.push(`${name} is too narrow`)
    if (!runsAlong(outline, door)) return problems.push(`${name} is not along a wall`)
    const front = { x: door.centre.x + door.inwards.x * DOOR.clear, y: door.centre.y + door.inwards.y * DOOR.clear }
    if (!isFree(room, front, HERO_ROOM) || !isReached(room, front)) problems.push(`${name} cannot be reached`)
  })
  return problems
}

const chestProblems = (json: RoomJson, room: Room): string[] => {
  if (!json.chest || !room.chest) return []
  if (json.kind === 'boss') return ['a boss room has no chest']
  const bare = { ...spaceOf({ ...json, chest: null }), json }
  const isPlaced = [room.chest, ...chestFootprint(json.chest)].every((point) => isGround(bare, point))
  if (!isPlaced) return ['the chest is not on free ground']
  const cell = cellAt(room.grid, room.chest)
  const isNear = cell !== null && distance(centreOf(room.grid, cell), room.chest) < CHEST.reach - CELL / 2
  return isNear ? [] : ['the chest cannot be reached']
}

export const roomProblems = (json: RoomJson): string[] => {
  const shapes = shapeProblems(json)
  if (shapes.length) return shapes
  const room = compileRoom(json)
  const problems = [...doorProblems(room), ...chestProblems(json, room)]
  if (!isFree(room, room.entry, HERO_ROOM)) problems.push('the entry is not on free ground')
  room.spawns.forEach((spawn, i) => {
    if (!isFree(room, spawn, SPAWN_ROOM) || !isReached(room, spawn)) problems.push(`spawn ${i + 1} is not on ground in reach`)
    else if (distance(spawn, room.entry) < SPAWN_GAP) problems.push(`spawn ${i + 1} is too close to the entry`)
  })
  if (room.grid.cutOff > MOST_CUT_OFF) problems.push('a part of the room is out of reach')
  if (room.pits.some((pit) => insidePolygon(pit, room.entry))) problems.push('the entry is over a pit')
  return problems
}
