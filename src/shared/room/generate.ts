import { distance, type Point, polygonProblem } from '../geometry/polygon.ts'
import { distanceToSegment, lerp } from '../geometry/segment.ts'
import { between, type Chance, chanceOf, draw, oneOf, shuffled, whole } from '../random.ts'
import type { PropName } from './catalog.ts'
import { roomProblems } from './check.ts'
import { inwardsOf, isFree, isGround, placeOf, type Space, spaceOf } from './compile.ts'
import type { Ground, Place, RoomJson, Tier, WaveJson } from './schema.ts'

type FightTier = Exclude<Tier, 'boss'>

const TRIES = 400
const DOOR_WIDTH = 2.4
const SPAWNS = 9
const SIZES: Record<
  FightTier,
  { width: [number, number]; height: [number, number]; lobes: [number, number]; blocks: [number, number]; pits: [number, number] }
> = {
  1: { width: [14, 17], height: [12, 15], lobes: [1, 2], blocks: [2, 3], pits: [0, 1] },
  2: { width: [15, 19], height: [14, 17], lobes: [1, 3], blocks: [3, 5], pits: [1, 2] },
  3: { width: [17, 21], height: [15, 19], lobes: [2, 3], blocks: [4, 6], pits: [1, 3] },
}
const COSTS = { rusher: 1, shooter: 2, brute: 3 }
const BUDGETS: Record<FightTier, number[][]> = {
  1: [
    [5, 7, 8],
    [4, 6, 9],
  ],
  2: [
    [8, 11, 12],
    [7, 10, 13],
  ],
  3: [
    [10, 13, 14],
    [9, 12, 14, 10],
  ],
}
const GROUND: Record<FightTier, readonly Ground[]> = { 1: ['grass', 'dirt'], 2: ['dirt', 'concrete'], 3: ['concrete', 'tile'] }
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

const isSound = (places: Place[]) => polygonProblem(places.map(([x, y]) => ({ x, y }))) === null

const floorsOf = (chance: Chance, tier: FightTier): Place[][] => {
  const { width, height, lobes } = SIZES[tier]
  const [w, h] = [between(chance, ...width), between(chance, ...height)]
  const sides = shuffled(chance, [0, 1, 2, 3, 4, 5, 6, 7]).slice(0, whole(chance, ...lobes))
  const around = sides.map((side) => {
    const angle = (side * Math.PI) / 4
    return roundish(chance, { x: (Math.cos(angle) * w) / 2.1, y: (Math.sin(angle) * h) / 2.1 }, between(chance, 3.2, 4.6))
  })
  return [cutRectangle(chance, w, h), ...around]
}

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
const furnish = (chance: Chance, json: RoomJson, tier: FightTier): RoomJson => {
  let current = json
  const { blocks, pits } = SIZES[tier]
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

  for (let i = whole(chance, ...pits); i > 0; i--) {
    const radius = between(chance, 1.1, 1.9)
    add(roomFor(radius * 1.15), radius + 2.6, (at) => {
      const pit = roundish(chance, at, radius, 0.25)
      return isSound(pit) ? { pits: [...current.pits, pit] } : {}
    })
  }
  for (let i = whole(chance, ...blocks); i > 0; i--) {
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
  for (let i = whole(chance, 1, 2); i > 0; i--) add(roomFor(1.4), 3.6, prop(STANDING))
  for (let i = whole(chance, 5, 8); i > 0; i--) {
    add((space, at) => wallGap(space, at) > 0.6 && wallGap(space, at) < 1.1, 3.4, prop(WALLSIDE))
  }
  return current
}

const spawnsOf = (chance: Chance, json: RoomJson): Place[] => {
  const space = spaceOf(json)
  const kept: Point[] = []
  for (let i = 0; i < TRIES * 3 && kept.length < SPAWNS; i++) {
    const at = somewhere(chance, space)
    if (!isFree(space, at, 0.9) || distance(at, space.entry) < 5.5) continue
    if (kept.every((other) => distance(other, at) > 2.4)) kept.push(at)
  }
  return kept.map(placeOf)
}

const wavesOf = (chance: Chance, tier: FightTier): WaveJson[] =>
  oneOf(chance, BUDGETS[tier]).map((budget, i) => {
    const wave = { rusher: 0, shooter: 0, brute: 0 }
    const most = { rusher: 8, shooter: Number(tier) + 1, brute: tier === '1' ? 0 : i === 0 ? 1 : Number(tier) - 1 }
    for (let left = budget; left > 0; ) {
      const kinds = (['rusher', 'shooter', 'brute'] as const).filter((kind) => COSTS[kind] <= left && wave[kind] < most[kind])
      if (!kinds.length) break
      const kind = oneOf(chance, kinds)
      wave[kind]++
      left -= COSTS[kind]
    }
    return Object.fromEntries(Object.entries(wave).filter(([, count]) => count > 0))
  })

const attempt = (chance: Chance, id: string, tier: FightTier, seed: number): RoomJson | null => {
  const floors = floorsOf(chance, tier)
  if (!floors.every(isSound)) return null
  const bare: RoomJson = {
    version: 1,
    id,
    tier,
    seed,
    edited: false,
    ground: oneOf(chance, GROUND[tier]),
    floors,
    pits: [],
    blocks: [],
    props: [],
    entry: [0, 0],
    doors: [],
    spawns: [],
    waves: wavesOf(chance, tier),
  }
  const space = spaceOf(bare)
  const doors = doorsOf(chance, space)
  const entry = entryOf(chance, space)
  if (!doors.length || !entry) return null
  const furnished = furnish(chance, { ...bare, doors, entry: placeOf(entry) }, tier)
  const room = { ...furnished, spawns: spawnsOf(chance, furnished) }
  return room.spawns.length >= 6 && !roomProblems(room).length ? room : null
}

// The same seed always gives the same room.
export const generateRoom = (id: string, tier: FightTier, seed: number): RoomJson => {
  const chance = chanceOf(seed)
  for (let i = 0; i < 60; i++) {
    const room = attempt(chance, id, tier, seed)
    if (room) return room
  }
  throw new Error(`No sound room from seed ${seed}`)
}
