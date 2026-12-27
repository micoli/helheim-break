import { z } from 'zod'
import type { RoomJson } from '../shared/room/schema.ts'
import { ATTRIBUTES } from '../shared/world/attributes.ts'
import { CLASS_NAMES } from '../shared/world/classes.ts'
import { EFFECT_IDS } from '../shared/world/effects.ts'
import { MOST_EFFECTS, WIDE_OFFERS, WORN_SLOTS } from '../shared/world/equipment.ts'
import { ITEM_IDS } from '../shared/world/items.ts'
import { LAST_FLOOR, REWARDS, ROOMS_PER_FLOOR, type Run } from '../shared/world/run.ts'
import { WEAPON_NAMES } from '../shared/world/weapons.ts'
import { giftsSchema, unlocksSchema } from './profileSchema.ts'

const KEY = 'helheim-break.run'

const pieceSchema = z.object({ level: z.number().int().min(1), effects: z.array(z.enum(EFFECT_IDS)).max(MOST_EFFECTS) })

const offerSchema = z.union([
  z.object({ slot: z.literal('weapon'), weapon: z.enum(WEAPON_NAMES), piece: pieceSchema }),
  z.object({ slot: z.enum(WORN_SLOTS), piece: pieceSchema }),
])

const runSchema: z.ZodType<Run> = z.object({
  version: z.literal(7),
  seed: z.number(),
  chance: z.object({ state: z.number() }),
  floor: z.number().int().min(1).max(LAST_FLOOR),
  rooms: z.array(z.string()).max(ROOMS_PER_FLOOR),
  before: z.array(z.string()).max(ROOMS_PER_FLOOR),
  reward: z.enum(REWARDS).nullable(),
  halt: z
    .object({
      points: z.number().int().min(0),
      offers: z.array(offerSchema.nullable()).max(WIDE_OFFERS),
      redraws: z.number().int().min(0),
    })
    .nullable(),
  heroes: z
    .array(
      z.object({
        class: z.enum(CLASS_NAMES),
        health: z.number().positive(),
        attributes: z.record(z.enum(ATTRIBUTES), z.number().int().min(0)),
        gifts: giftsSchema,
        weapon: z.enum(WEAPON_NAMES),
        equipment: z.object({
          weapon: pieceSchema,
          armour: pieceSchema.nullable(),
          boots: pieceSchema.nullable(),
          amulet: pieceSchema.nullable(),
        }),
        items: z.array(z.enum(ITEM_IDS)),
        shield: z.number().int().min(0),
        revivesUsed: z.number().int().min(0),
      }),
    )
    .min(1),
  hacksilver: z.number().int().min(0),
  unlocks: unlocksSchema,
  freeRedraws: z.number().int().min(0),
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
