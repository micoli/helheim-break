import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { resolve } from 'node:path'
import { isMainThread, Worker, workerData } from 'node:worker_threads'
import { triedFloorsOf, tryRoom } from '../../src/playtest/trial.ts'
import { compileRoom } from '../../src/shared/room/compile.ts'
import { formatRoom } from '../../src/shared/room/format.ts'
import { areaFrom, generateRoom, ROOM_AREA } from '../../src/shared/room/generate.ts'

const DIR = resolve(import.meta.dirname, '../../src/shared/room/rooms')
// Each batch spreads over the whole range of areas, so that adding one keeps the rooms before it.
const BATCHES = [
  { first: 1, count: 60 },
  { first: 61, count: 40 },
]
const COUNT = BATCHES.reduce((total, { count }) => total + count, 0)
const FIGHTS = 4
const WINS = 3
const SEEDS = 100_000

const isEdited = (file: string) => existsSync(file) && JSON.parse(readFileSync(file, 'utf8')).edited === true

// Each room has a share of the range of areas to itself within its batch, the first ones being the smallest.
const hasAreaOf = (number: number, seed: number): boolean => {
  const batch = BATCHES.find(({ first, count }) => number < first + count)
  if (!batch) return false
  const share = (areaFrom(seed) - ROOM_AREA.least) / (ROOM_AREA.most - ROOM_AREA.least)
  return Math.floor(share * batch.count) === number - batch.first
}

const makeRoom = (number: number, base: number): string => {
  const id = `fight-${String(number).padStart(2, '0')}`
  const file = resolve(DIR, `${id}.json`)
  if (isEdited(file)) return `${id}: edited by hand, kept`
  const first = base * 10_000_000 + number * SEEDS
  for (let seed = first; seed < first + SEEDS; seed++) {
    if (!hasAreaOf(number, seed)) continue
    const json = generateRoom(id, seed)
    const outcomes = triedFloorsOf(1).map((floor) => tryRoom(compileRoom(json), floor, FIGHTS))
    if (outcomes.some((fights) => fights.filter(({ won }) => won).length < WINS)) continue
    writeFileSync(file, formatRoom(json))
    const told = outcomes.flat().map(({ won, seconds, health }) => `${won ? 'won' : 'lost'} ${seconds}s ${health}hp`)
    return `${id}: seed ${seed}, ${Math.round(areaFrom(seed))} m², ${told.join(', ')}`
  }
  throw new Error(`${id}: the simulated player won none of its rooms`)
}

if (isMainThread) {
  // Another base gives another set of rooms.
  const base = Number(process.argv[2] ?? 1)
  const only = process.argv[3] === undefined ? null : Number(process.argv[3])
  const isRoom = only === null || (Number.isInteger(only) && only >= 1 && only <= COUNT)
  if (!Number.isInteger(base) || !isRoom) throw new Error(`usage: npm run rooms:make -- [whole number] [room, from 1 to ${COUNT}]`)
  mkdirSync(DIR, { recursive: true })
  const numbers = only === null ? Array.from({ length: COUNT }, (_, i) => i + 1) : [only]
  const threads = Math.min(availableParallelism(), numbers.length)
  for (let thread = 0; thread < threads; thread++) {
    new Worker(import.meta.filename, { workerData: { base, numbers: numbers.filter((_, i) => i % threads === thread) } })
  }
} else {
  const { base, numbers } = workerData as { base: number; numbers: number[] }
  for (const number of numbers) console.log(makeRoom(number, base))
}
