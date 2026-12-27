import { distance, insidePolygon, type Point } from '../shared/geometry/polygon.ts'
import { distanceToSegment, edgesOf } from '../shared/geometry/segment.ts'
import { chestFootprint, footprint, placeOf, pointOf } from '../shared/room/compile.ts'
import type { Place, RoomJson } from '../shared/room/schema.ts'

// From the first picked to the last.
export const LISTS = ['entry', 'spawns', 'doors', 'chest', 'props', 'blocks', 'pits', 'floors'] as const
export type ListName = (typeof LISTS)[number]

export interface Selection {
  list: ListName
  index: number
}

const PICK = 0.45

export const isShape = (list: ListName): list is 'blocks' | 'pits' | 'floors' => list === 'blocks' || list === 'pits' || list === 'floors'

export const countOf = (json: RoomJson, list: ListName): number => {
  if (list === 'entry') return 1
  if (list === 'chest') return json.chest ? 1 : 0
  return json[list].length
}

// The points that can be dragged one by one, a prop, a spawn, the chest and the entry having a single one.
export const pointsIn = (json: RoomJson, { list, index }: Selection): Point[] => {
  if (list === 'entry') return [pointOf(json.entry)]
  if (list === 'chest') return json.chest ? [pointOf(json.chest.at)] : []
  if (list === 'spawns') return [pointOf(json.spawns[index]!)]
  if (list === 'props') return [pointOf(json.props[index]!.at)]
  if (list === 'doors') return [pointOf(json.doors[index]!.from), pointOf(json.doors[index]!.to)]
  return json[list][index]!.map(pointOf)
}

const replaced = <T>(values: T[], index: number, value: T): T[] => values.map((each, i) => (i === index ? value : each))

export const withPoints = (json: RoomJson, { list, index }: Selection, points: Point[]): RoomJson => {
  const places: Place[] = points.map(placeOf)
  const [first, second] = places
  if (list === 'entry') return { ...json, entry: first! }
  if (list === 'chest') return { ...json, chest: json.chest && { ...json.chest, at: first! } }
  if (list === 'spawns') return { ...json, spawns: replaced(json.spawns, index, first!) }
  if (list === 'props') return { ...json, props: replaced(json.props, index, { ...json.props[index]!, at: first! }) }
  if (list === 'doors') return { ...json, doors: replaced(json.doors, index, { from: first!, to: second! }) }
  return { ...json, [list]: replaced(json[list], index, places) }
}

const isUnder = (json: RoomJson, selection: Selection, point: Point): boolean => {
  const { list, index } = selection
  const points = pointsIn(json, selection)
  if (list === 'floors') {
    // Picked by their border or their corners, so that a drag inside them selects nothing.
    return edgesOf(points).some((edge) => distanceToSegment(edge, point) < PICK / 2)
  }
  if (isShape(list)) return insidePolygon(points, point)
  if (list === 'props') return insidePolygon(footprint(json.props[index]!), point)
  if (list === 'chest') return json.chest !== null && insidePolygon(chestFootprint(json.chest), point)
  if (list === 'doors') return distanceToSegment({ a: points[0]!, b: points[1]! }, point) < PICK
  return distance(points[0]!, point) < PICK
}

export const pick = (json: RoomJson, point: Point): Selection | null => {
  for (const list of LISTS) {
    for (let index = countOf(json, list) - 1; index >= 0; index--) {
      if (isUnder(json, { list, index }, point)) return { list, index }
    }
  }
  return null
}
