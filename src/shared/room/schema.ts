import { z } from 'zod'
import { PROP_NAMES } from './catalog.ts'

export const ENEMY_KINDS = ['rusher', 'shooter', 'brute', 'boss'] as const
export type EnemyKind = (typeof ENEMY_KINDS)[number]

export const GROUNDS = ['concrete', 'tile', 'dirt', 'grass'] as const
export type Ground = (typeof GROUNDS)[number]

export const TIERS = ['1', '2', '3', 'boss'] as const
export type Tier = (typeof TIERS)[number]

const place = z.tuple([z.number(), z.number()])
const polygon = z.array(place).min(3)
const count = z.number().int().min(0).max(20)

export const roomSchema = z.strictObject({
  version: z.literal(1),
  id: z.string().regex(/^[a-z0-9-]{1,40}$/),
  tier: z.enum(TIERS),
  // What it was generated from, null when drawn by hand.
  seed: z.number().int().nullable(),
  // The generator never overwrites an edited room.
  edited: z.boolean(),
  ground: z.enum(GROUNDS),
  // The ground is the union of these.
  floors: z.array(polygon).min(1),
  pits: z.array(polygon),
  blocks: z.array(polygon),
  props: z.array(z.strictObject({ model: z.enum(PROP_NAMES), at: place, turn: z.number() })),
  entry: place,
  // Each runs along the border of the ground.
  doors: z.array(z.strictObject({ from: place, to: place })),
  spawns: z.array(place).min(1),
  waves: z.array(z.partialRecord(z.enum(ENEMY_KINDS), count)).min(1),
})

export type RoomJson = z.infer<typeof roomSchema>
export type Place = z.infer<typeof place>
export type WaveJson = RoomJson['waves'][number]
