import { z } from 'zod'
import type { RoomJson } from '../shared/room/schema.ts'
import { ATTRIBUTES } from '../shared/world/attributes.ts'
import { CLASS_NAMES } from '../shared/world/classes.ts'
import { LAST_FLOOR, REWARDS, ROOMS_PER_FLOOR, type Run } from '../shared/world/run.ts'
import { WEAPON_NAMES } from '../shared/world/weapons.ts'

const KEY = 'helheim-break.run'

const runSchema: z.ZodType<Run> = z.object({
  version: z.literal(5),
  chance: z.object({ state: z.number() }),
  floor: z.number().int().min(1).max(LAST_FLOOR),
  rooms: z.array(z.string()).min(1).max(ROOMS_PER_FLOOR),
  before: z.array(z.string()).max(ROOMS_PER_FLOOR),
  reward: z.enum(REWARDS).nullable(),
  halt: z.object({ points: z.number().int().min(0) }).nullable(),
  heroes: z
    .array(
      z.object({
        class: z.enum(CLASS_NAMES),
        health: z.number().positive(),
        attributes: z.record(z.enum(ATTRIBUTES), z.number().int().min(0)),
        weapon: z.enum(WEAPON_NAMES),
      }),
    )
    .min(1),
  hacksilver: z.number().int().min(0),
  time: z.number(),
  kills: z.number(),
})

// Null as well when the save has an older format, or the room to enter is gone.
export const readRun = (text: string | null, rooms: readonly RoomJson[]): Run | null => {
  if (!text) return null
  try {
    const run = runSchema.parse(JSON.parse(text))
    return run.halt || rooms.some(({ id }) => id === run.rooms.at(-1)) ? run : null
  } catch {
    return null
  }
}

// Private browsing may refuse to store anything: the run then goes on unsaved.
export const loadRun = (rooms: readonly RoomJson[]): Run | null => {
  try {
    return readRun(localStorage.getItem(KEY), rooms)
  } catch {
    return null
  }
}

export const saveRun = (run: Run): void => {
  try {
    localStorage.setItem(KEY, JSON.stringify(run))
  } catch {}
}

export const forgetRun = (): void => {
  try {
    localStorage.removeItem(KEY)
  } catch {}
}
