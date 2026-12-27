import { distance, type Point } from '../shared/geometry/polygon.ts'
import { closestOn, distanceToSegment, edgesOf, lerp } from '../shared/geometry/segment.ts'
import type { PropName } from '../shared/room/catalog.ts'
import { placeOf, pointOf, spaceOf } from '../shared/room/compile.ts'
import type { Place, RoomJson } from '../shared/room/schema.ts'
import { isShape, pointsIn, type Selection, withPoints } from './elements.ts'
import type { Tool } from './tools.ts'

const DOOR_WIDTH = 2.4
const NEAR = 0.4

export interface Outcome {
  json: RoomJson
  selection: Selection | null
}

export const snapped = ({ x, y }: Point, step: number): Point => ({
  x: Math.round(Math.round(x / step) * step * 1e4) / 1e4,
  y: Math.round(Math.round(y / step) * step * 1e4) / 1e4,
})

const exact = ({ x, y }: Point): Point => ({ x: Math.round(x * 1e4) / 1e4, y: Math.round(y * 1e4) / 1e4 })

// A door as wide as the wall allows, on the wall closest to a point.
export const doorNear = (json: RoomJson, point: Point): RoomJson['doors'][number] | null => {
  const walls = spaceOf(json).outline.filter(({ a, b }) => distance(a, b) >= DOOR_WIDTH)
  const [wall] = walls.sort((s, t) => distanceToSegment(s, point) - distanceToSegment(t, point))
  if (!wall) return null
  const length = distance(wall.a, wall.b)
  const half = DOOR_WIDTH / 2 / length
  const along = Math.max(half, Math.min(1 - half, distance(wall.a, closestOn(wall, point)) / length))
  const [from, to] = [lerp(wall.a, wall.b, along - half), lerp(wall.a, wall.b, along + half)]
  return { from: placeOf(exact(from)), to: placeOf(exact(to)) }
}

export const move = (json: RoomJson, selection: Selection, dx: number, dy: number, part?: number): RoomJson => {
  const points = pointsIn(json, selection)
  if (selection.list === 'doors') {
    const [a, b] = points as [Point, Point]
    const middle = lerp(a, b, 0.5)
    const door = doorNear(json, { x: middle.x + dx, y: middle.y + dy })
    return door ? { ...json, doors: json.doors.map((each, i) => (i === selection.index ? door : each)) } : json
  }
  const moved = points.map((point, i) => (part === undefined || part === i ? exact({ x: point.x + dx, y: point.y + dy }) : point))
  return withPoints(json, selection, moved)
}

// The entry can only be moved, and a room keeps at least one floor and one spawn.
export const canRemove = (json: RoomJson, { list }: Selection): boolean =>
  list !== 'entry' && !((list === 'floors' || list === 'spawns') && json[list].length === 1)

export const remove = (json: RoomJson, selection: Selection): RoomJson => {
  const { list, index } = selection
  if (list === 'entry' || !canRemove(json, selection)) return json
  if (list === 'chest') return { ...json, chest: null }
  return { ...json, [list]: (json[list] as unknown[]).filter((_, i) => i !== index) }
}

const add = (json: RoomJson, list: Exclude<Selection['list'], 'entry' | 'chest'>, element: unknown): Outcome => ({
  json: { ...json, [list]: [...json[list], element] },
  selection: { list, index: json[list].length },
})

export const drawn = (json: RoomJson, tool: Tool, a: Point, b: Point): Outcome | null => {
  if (a.x === b.x || a.y === b.y) return null
  const corners: Place[] = [
    [a.x, a.y],
    [b.x, a.y],
    [b.x, b.y],
    [a.x, b.y],
  ]
  if (tool === 'floor') return add(json, 'floors', corners)
  if (tool === 'pit') return add(json, 'pits', corners)
  return tool === 'block' ? add(json, 'blocks', corners) : null
}

export const placed = (json: RoomJson, tool: Tool, at: Point, model: PropName): Outcome | null => {
  if (tool === 'prop') return add(json, 'props', { model, at: placeOf(at), turn: 0 })
  // A room has one at most.
  if (tool === 'chest')
    return { json: { ...json, chest: { at: placeOf(at), turn: json.chest?.turn ?? 0 } }, selection: { list: 'chest', index: 0 } }
  if (tool === 'spawn') return add(json, 'spawns', placeOf(at))
  if (tool === 'entry') return { json: { ...json, entry: placeOf(at) }, selection: { list: 'entry', index: 0 } }
  const door = tool === 'door' ? doorNear(json, at) : null
  return door && add(json, 'doors', door)
}

// Takes away the corner of a shape at a point, or adds one to the edge there.
export const toggleCorner = (json: RoomJson, selection: Selection, at: Point): RoomJson => {
  if (!isShape(selection.list)) return json
  const points = pointsIn(json, selection)
  const corner = points.findIndex((point) => distance(point, at) < NEAR)
  if (corner >= 0) {
    return points.length > 3 ? withPoints(json, selection, points.filter((_, i) => i !== corner)) : json // biome-ignore format: a line
  }
  const edge = edgesOf(points).findIndex((segment) => distanceToSegment(segment, at) < NEAR)
  return edge < 0 ? json : withPoints(json, selection, points.toSpliced(edge + 1, 0, exact(at)))
}

export const turned = (json: RoomJson, { list, index }: Selection, by: number): RoomJson => {
  const from = list === 'chest' ? json.chest?.turn : list === 'props' ? json.props[index]!.turn : undefined
  if (from === undefined) return json
  const turn = (Math.round((((from + by) % (Math.PI * 2)) + Math.PI * 2) * 1000) / 1000) % 6.283
  if (list === 'chest') return { ...json, chest: json.chest && { ...json.chest, turn } }
  return { ...json, props: json.props.map((prop, i) => (i === index ? { ...prop, turn } : prop)) }
}

export const boundsOf = ({ floors }: RoomJson) => {
  const points = floors.flat().map(pointOf)
  const [xs, ys] = [points.map(({ x }) => x), points.map(({ y }) => y)]
  const [left, top] = [Math.min(...xs), Math.min(...ys)]
  return { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top }
}
