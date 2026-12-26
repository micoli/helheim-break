import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { TRIED_FLOORS, tryRoom } from '../../src/playtest/trial.ts'
import { compileRoom } from '../../src/shared/room/compile.ts'
import { formatRoom } from '../../src/shared/room/format.ts'
import { generateRoom } from '../../src/shared/room/generate.ts'

const DIR = resolve(import.meta.dirname, '../../src/shared/room/rooms')
const COUNTS = { 1: 7, 2: 7, 3: 6 } as const
const FIGHTS = 4
const WINS = 3
const SEEDS = 40

const isEdited = (file: string) => existsSync(file) && JSON.parse(readFileSync(file, 'utf8')).edited === true

type Size = keyof typeof COUNTS

const makeRoom = (size: Size, index: number, base: number): string => {
  const id = `tier-${size}-${String(index).padStart(2, '0')}`
  const file = resolve(DIR, `${id}.json`)
  if (isEdited(file)) return `${id}: edited by hand, kept`
  const first = base * 1_000_000 + size * 10_000 + index * 100
  for (let seed = first; seed < first + SEEDS; seed++) {
    const json = generateRoom(id, `${size}`, seed)
    const outcomes = TRIED_FLOORS.map((floor) => tryRoom(compileRoom(json), floor, FIGHTS))
    if (outcomes.some((fights) => fights.filter(({ won }) => won).length < WINS)) continue
    writeFileSync(file, formatRoom(json))
    return `${id}: seed ${seed}, ${outcomes
      .flat()
      .map(({ won, seconds, health }) => `${won ? 'won' : 'lost'} ${seconds}s ${health}hp`)
      .join(', ')}`
  }
  throw new Error(`${id}: the simulated player won none of ${SEEDS} rooms`)
}

// Another base gives another set of rooms.
const base = Number(process.argv[2] ?? 1)
if (!Number.isInteger(base)) throw new Error('usage: npm run rooms:make -- [whole number]')
const sizes = ([1, 2, 3] as const).filter((size) => !process.argv[3] || Number(process.argv[3]) === size)

mkdirSync(DIR, { recursive: true })
if (sizes.length > 1) {
  // Each size in a process of its own.
  for (const size of sizes) {
    const child = spawn(process.execPath, [import.meta.filename, String(base), String(size)], { stdio: 'inherit' })
    child.on('exit', (code) => {
      if (code) process.exitCode = code
    })
  }
} else for (const size of sizes) for (let index = 1; index <= COUNTS[size]; index++) console.log(makeRoom(size, index, base))
