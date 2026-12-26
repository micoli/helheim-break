import { z } from 'zod'
import type { RoomJson } from '../shared/room/schema.ts'
import { FLOORS } from '../shared/world/fight.ts'
import { FLOORS_OF_RUN, type Run } from '../shared/world/run.ts'
import { UPGRADE_IDS, UPGRADE_KINDS } from '../shared/world/upgrades.ts'

const KEY = 'helheim-break.run'

const runSchema: z.ZodType<Run> = z.object({
  version: z.literal(1),
  chance: z.object({ state: z.number() }),
  depth: z
    .number()
    .int()
    .min(0)
    .max(FLOORS_OF_RUN.length - 1),
  floor: z.number().int().min(1).max(FLOORS),
  rooms: z.array(z.string()).min(1),
  reward: z.enum([...UPGRADE_KINDS, 'heal']).nullable(),
  heroes: z.array(z.object({ health: z.number().positive(), upgrades: z.array(z.enum(UPGRADE_IDS)), revivesUsed: z.number() })).min(1),
  time: z.number(),
  kills: z.number(),
})

// Null as well when the save comes from a version whose rooms or upgrades are gone.
export const readRun = (text: string | null, rooms: readonly RoomJson[]): Run | null => {
  if (!text) return null
  try {
    const run = runSchema.parse(JSON.parse(text))
    return run.rooms.every((id) => rooms.some((room) => room.id === id)) ? run : null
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
