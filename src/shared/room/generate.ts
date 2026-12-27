import { distance, type Point, polygonProblem } from '../geometry/polygon.ts'
import { areaOfUnion, distanceToSegment, lerp } from '../geometry/segment.ts'
import { between, type Chance, chanceOf, draw, oneOf, shuffled, whole } from '../random.ts'
import { CHEST, type PropName } from './catalog.ts'
import { roomProblems } from './check.ts'
import { inwardsOf, isFree, isGround, placeOf, pointOf, type Space, spaceOf } from './compile.ts'
import { GROUNDS, type Place, type RoomJson } from './schema.ts'

// In square metres: from the usual room of the proof of concept to twice as much.
export const ROOM_AREA = { least: 270, most: 540 }

const TRIES = 400
const DOOR_WIDTH = 2.4
// In the smallest room; there are twice as many in the largest.
const COUNTS = { pits: [0.5, 2], blocks: [2.5, 4.5], standing: [1, 2], wallside: [5, 8], spawns: [9, 9] } as const
const FEWEST_SPAWNS = 6
// How far from the area wanted a room may be.
const AREA_GAP = 0.01
const WALLSIDE: readonly PropName[] = ['crate', 'crate-long', 'crate-stack', 'barrel', 'barrels', 'sacks', 'rock', 'logs', 'lamppost']
const STANDING: readonly PropName[] = ['big-rock', 'well', 'statue', 'crate-long', 'lamppost']

const snap = (value: number) => Math.round(value * 2) / 2
const round = (value: number) => Math.round(value * 100) / 100

// A rectangle with its corners cut, each more or less.
const cutRectangle = (chance: Chance, width: number, height: number): Place[] => {
  const cut = () => snap(between(chance, 0.5, Math.min(width, height) * 0.32))
  const [a, b, c, d] = [cut(), cut(), cut(), cut()]
  const [w, h] = [snap(width / 2), snap(height / 2)]
  return [
    [-w + a, -h],
    [w - b, -h],
    [w, -h + b],
    [w, h - c],
    [w - c, h],
    [-w + d, h],
    [-w, h - d],
    [-w, -h + a],
  ]
}

const roundish = (chance: Chance, centre: Point, radius: number, step = 0.5): Place[] => {
  const sides = whole(chance, 5, 8)
  const turn = draw(chance) * Math.PI
  return Array.from({ length: sides }, (_, i) => {
    const angle = turn + (i * 2 * Math.PI) / sides
    const reach = radius * between(chance, 0.85, 1.15)
    const at = (value: number) => Math.round(value / step) * step
    return [at(centre.x + Math.cos(angle) * reach), at(centre.y + Math.sin(angle) * reach)]
  })
}

const bar = (centre: Point, length: number, thickness: number, turn: number): Place[] => {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ] as const
  return corners.map(([sx, sy]) => {
    const [x, y] = [(sx * length) / 2, (sy * thickness) / 2]
    return [round(centre.x + x * cos - y * sin), round(centre.y + x * sin + y * cos)]
  })
}

const isSound = (places: Place[]) => polygonProblem(places.map(pointOf)) === null

// `side` is that of a square as large as the main part.
const floorsOf = (chance: Chance, side: number): Place[][] => {
  const stretch = Math.sqrt(between(chance, 1, 1.4))
  const [w, h] = draw(chance) < 0.5 ? [side * stretch, side / stretch] : [side / stretch, side * stretch]
  const sides = shuffled(chance, [0, 1, 2, 3, 4, 5, 6, 7]).slice(0, whole(chance, 1, 3))
  const around = sides.map((each) => {
    const angle = (each * Math.PI) / 4
    return roundish(chance, { x: (Math.cos(angle) * w) / 2.1, y: (Math.sin(angle) * h) / 2.1 }, side * between(chance, 0.2, 0.28))
  })
  return [cutRectangle(chance, w, h), ...around]
}

// Draws a shape, then grows or shrinks it until its ground has the area wanted.
const floorsWith = (chance: Chance, area: number): Place[][] | null => {
  const shape = Math.floor(draw(chance) * 2 ** 32)
  let side = Math.sqrt(area)
  for (let i = 0; i < 8; i++) {
    const floors = floorsOf(chanceOf(shape), side)
    if (!floors.every(isSound)) return null
    const ratio = area / areaOfUnion(floors.map((places) => places.map(pointOf)))
    if (Math.abs(1 - ratio) < AREA_GAP) return floors
    side *= Math.sqrt(ratio)
  }
  return null
}

const countIn = (chance: Chance, area: number, [least, most]: readonly [number, number]) =>
  Math.round((between(chance, least, most) * area) / ROOM_AREA.least)

// The view looks towards low x and low y, where walls are drawn whole: doors go there and the hero comes in from the other side.
const farness = ({ x, y }: Point) => -(x + y) / Math.SQRT2

const doorsOf = (chance: Chance, { floors, outline }: Space): RoomJson['doors'] => {
  const candidates = outline.filter((edge) => distance(edge.a, edge.b) >= DOOR_WIDTH + 0.8 && farness(inwardsOf(floors, edge)) < -0.3)
  const [first, ...others] = shuffled(chance, candidates)
  const centre = first && lerp(first.a, first.b, 0.5)
  const second = centre && others.find(({ a, b }) => distance(lerp(a, b, 0.5), centre) > 5)
  if (!first || !second) return []
  return [first, second].map(({ a, b }) => {
    const half = DOOR_WIDTH / 2 / distance(a, b)
    const [from, to] = [lerp(a, b, 0.5 - half), lerp(a, b, 0.5 + half)]
    return { from: [round4(from.x), round4(from.y)], to: [round4(to.x), round4(to.y)] }
  })
}
const round4 = (value: number) => Math.round(value * 1e4) / 1e4

const somewhere = (chance: Chance, { floors }: Space): Point => {
  const points = floors.flat()
  const [xs, ys] = [points.map(({ x }) => x), points.map(({ y }) => y)]
  return { x: snap(between(chance, Math.min(...xs), Math.max(...xs))), y: snap(between(chance, Math.min(...ys), Math.max(...ys))) }
}

const entryOf = (chance: Chance, space: Space): Point | null => {
  const spots = Array.from({ length: TRIES }, () => somewhere(chance, space)).filter((spot) => isFree(space, spot, 1.4))
  return spots.sort((a, b) => farness(a) - farness(b))[0] ?? null
}

const wallGap = ({ solids }: Space, point: Point) => Math.min(...solids.map((solid) => distanceToSegment(solid, point)))

// Adds what fits, one at a time, away from the doors and the entry.
const furnish = (chance: Chance, json: RoomJson, area: number): RoomJson => {
  let current = json
  const kept = [json.entry, ...spaceOf(json).doors.map(({ centre }) => placeOf(centre))]
  const isAway = ({ x, y }: Point, gap: number) => kept.every(([kx, ky]) => Math.hypot(kx - x, ky - y) >= gap)
  const add = (gap: (space: Space, at: Point) => boolean, away: number, make: (at: Point) => Partial<RoomJson>) => {
    const space = spaceOf(current)
    for (let i = 0; i < TRIES; i++) {
      const at = somewhere(chance, space)
      if (!isGround(space, at) || !isAway(at, away) || !gap(space, at)) continue
      current = { ...current, ...make(at) }
      return
    }
  }
  const roomFor = (reach: number) => (space: Space, at: Point) => wallGap(space, at) >= reach + 1.5

  for (let i = countIn(chance, area, COUNTS.pits); i > 0; i--) {
    const radius = between(chance, 1.1, 1.9)
    add(roomFor(radius * 1.15), radius + 2.6, (at) => {
      const pit = roundish(chance, at, radius, 0.25)
      return isSound(pit) ? { pits: [...current.pits, pit] } : {}
    })
  }
  for (let i = countIn(chance, area, COUNTS.blocks); i > 0; i--) {
    if (draw(chance) < 0.45) {
      add(roomFor(0.8), 3, (at) => ({ blocks: [...current.blocks, roundish(chance, at, 0.8, 0.05)] }))
      continue
    }
    const length = between(chance, 2, 3.6)
    const turn = (whole(chance, 0, 3) * Math.PI) / 4
    add(roomFor(length / 2), length / 2 + 2.4, (at) => ({ blocks: [...current.blocks, bar(at, length, 0.8, turn)] }))
  }
  const prop = (names: readonly PropName[]) => (at: Point) => ({
    props: [...current.props, { model: oneOf(chance, names), at: placeOf(at), turn: round(draw(chance) * Math.PI * 2) }],
  })
  for (let i = countIn(chance, area, COUNTS.standing); i > 0; i--) add(roomFor(1.4), 3.6, prop(STANDING))
  for (let i = countIn(chance, area, COUNTS.wallside); i > 0; i--) {
    add((space, at) => wallGap(space, at) > 0.6 && wallGap(space, at) < 1.1, 3.4, prop(WALLSIDE))
  }
  return current
}

const spawnsOf = (chance: Chance, json: RoomJson, area: number): Place[] => {
  const wanted = countIn(chance, area, COUNTS.spawns)
  const space = spaceOf(json)
  const kept: Point[] = []
  for (let i = 0; i < TRIES * 3 && kept.length < wanted; i++) {
    const at = somewhere(chance, space)
    if (!isFree(space, at, 0.9) || distance(at, space.entry) < 5.5) continue
    if (kept.every((other) => distance(other, at) > 2.4)) kept.push(at)
  }
  return kept.map(placeOf)
}

// Its front towards the view, more or less.
const CHEST_TURNS = [0, 5.5, 4.71]
const CHEST_ROOMS = 0.4

// With draws of its own, so that a seed gives the same room but for the chest.
const chestOf = (seed: number, json: RoomJson): RoomJson['chest'] => {
  const chance = chanceOf(seed ^ 0x6a09e667)
  if (draw(chance) >= CHEST_ROOMS) return null
  const space = spaceOf(json)
  const kept = [space.entry, ...space.spawns, ...space.doors.map(({ centre }) => centre)]
  for (let i = 0; i < TRIES; i++) {
    const at = somewhere(chance, space)
    const gap = wallGap(space, at)
    if (!isGround(space, at) || gap < CHEST.width * 0.6 || gap > 1.1 || kept.some((point) => distance(point, at) < 2.4)) continue
    const chest = { at: placeOf(at), turn: oneOf(chance, CHEST_TURNS) }
    if (!roomProblems({ ...json, chest }).length) return chest
  }
  return null
}

const attempt = (chance: Chance, id: string, area: number, seed: number): RoomJson | null => {
  const floors = floorsWith(chance, area)
  if (!floors) return null
  const bare: RoomJson = {
    version: 1,
    id,
    kind: 'fight',
    seed,
    edited: false,
    ground: oneOf(chance, GROUNDS),
    floors,
    pits: [],
    blocks: [],
    props: [],
    entry: [0, 0],
    doors: [],
    spawns: [],
    chest: null,
  }
  const space = spaceOf(bare)
  const doors = doorsOf(chance, space)
  const entry = entryOf(chance, space)
  if (!doors.length || !entry) return null
  const furnished = furnish(chance, { ...bare, doors, entry: placeOf(entry) }, area)
  const room = { ...furnished, spawns: spawnsOf(chance, furnished, area) }
  if (room.spawns.length < (FEWEST_SPAWNS * area) / ROOM_AREA.least || roomProblems(room).length) return null
  return { ...room, chest: chestOf(seed, room) }
}

const drawArea = (chance: Chance) => between(chance, ROOM_AREA.least, ROOM_AREA.most)

// The area of the room a seed gives.
export const areaFrom = (seed: number): number => drawArea(chanceOf(seed))

// The same seed always gives the same room.
export const generateRoom = (id: string, seed: number): RoomJson => {
  const chance = chanceOf(seed)
  const area = drawArea(chance)
  for (let i = 0; i < 60; i++) {
    const room = attempt(chance, id, area, seed)
    if (room) return room
  }
  throw new Error(`No sound room from seed ${seed}`)
}
