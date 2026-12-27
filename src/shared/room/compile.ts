import { distance, insideAny, type Point } from '../geometry/polygon.ts'
import { areaOfUnion, areFurther, distanceBetween, distanceToSegment, edgesOf, lerp, outlineOf, type Segment } from '../geometry/segment.ts'
import { CHEST, PROPS, type Prop } from './catalog.ts'
import { createGrid, type Grid } from './grid.ts'
import type { Place, RoomJson } from './schema.ts'

export interface Solid extends Segment {
  kind: 'wall' | 'pit' | 'block' | 'prop'
}

export interface Door extends Segment {
  centre: Point
  // Towards the room.
  inwards: Point
}

export interface Room {
  json: RoomJson
  floors: Point[][]
  pits: Point[][]
  blocks: Point[][]
  // The chest included.
  props: Point[][]
  outline: Segment[]
  solids: Solid[]
  doors: Door[]
  spawns: Point[]
  // Its middle.
  chest: Point | null
  entry: Point
  grid: Grid
}

export type Space = Omit<Room, 'grid'>

export const pointOf = ([x, y]: Place): Point => ({ x, y })
export const placeOf = ({ x, y }: Point): Place => [x, y]

export const areaOfRoom = ({ floors }: RoomJson): number => areaOfUnion(floors.map((places) => places.map(pointOf)))

const cornersOf = ({ width, depth }: Prop, [x, y]: Place, turn: number): Point[] => {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ] as const
  return corners.map(([sx, sy]) => {
    const [px, py] = [(sx * width) / 2, (sy * depth) / 2]
    return { x: x + px * cos - py * sin, y: y + px * sin + py * cos }
  })
}

export const footprint = ({ model, at, turn }: RoomJson['props'][number]): Point[] => cornersOf(PROPS[model], at, turn)

export const chestFootprint = ({ at, turn }: NonNullable<RoomJson['chest']>): Point[] => cornersOf(CHEST, at, turn)

export const inwardsOf = (floors: Point[][], { a, b }: Segment): Point => {
  const length = distance(a, b) || 1
  const normal = { x: -(b.y - a.y) / length, y: (b.x - a.x) / length }
  const middle = lerp(a, b, 0.5)
  const isInside = insideAny(floors, { x: middle.x + normal.x * 0.05, y: middle.y + normal.y * 0.05 })
  return isInside ? normal : { x: -normal.x, y: -normal.y }
}

export const isGround = ({ floors, pits, blocks, props }: Space, point: Point, overPits = false): boolean =>
  insideAny(floors, point) && !insideAny(blocks, point) && !insideAny(props, point) && (overPits || !insideAny(pits, point))

// Whether a body of this radius fits there.
export const isFree = (space: Space, point: Point, radius: number): boolean =>
  isGround(space, point) &&
  space.solids.every((solid) => areFurther(solid, point, point, radius) || distanceToSegment(solid, point) >= radius)

export const isClear = (space: Space, from: Point, to: Point, radius: number, overPits = false): boolean =>
  space.solids.every(
    (solid) =>
      (overPits && solid.kind === 'pit') || areFurther(solid, from, to, radius) || distanceBetween(solid, { a: from, b: to }) >= radius,
  )

const solidsOf = (kind: Solid['kind'], polygons: Point[][]): Solid[] =>
  polygons.flatMap((points) => edgesOf(points).map((edge) => ({ ...edge, kind })))

export const spaceOf = (json: RoomJson): Space => {
  const [floors, pits, blocks] = [json.floors, json.pits, json.blocks].map((polygons) => polygons.map((points) => points.map(pointOf)))
  const props = [...json.props.map(footprint), ...(json.chest ? [chestFootprint(json.chest)] : [])]
  const outline = outlineOf(floors!)
  return {
    json,
    floors: floors!,
    pits: pits!,
    blocks: blocks!,
    props,
    outline,
    solids: [
      ...outline.map((edge) => ({ ...edge, kind: 'wall' as const })),
      ...solidsOf('pit', pits!),
      ...solidsOf('block', blocks!),
      ...solidsOf('prop', props),
    ],
    doors: json.doors.map(({ from, to }) => {
      const door = { a: pointOf(from), b: pointOf(to) }
      return { ...door, centre: lerp(door.a, door.b, 0.5), inwards: inwardsOf(floors!, door) }
    }),
    spawns: json.spawns.map(pointOf),
    chest: json.chest && pointOf(json.chest.at),
    entry: pointOf(json.entry),
  }
}

export const compileRoom = (json: RoomJson): Room => {
  const space = spaceOf(json)
  return { ...space, grid: createGrid(space) }
}
