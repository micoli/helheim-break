import { z } from 'zod'
import { PROP_NAMES } from './catalog.ts'

export const ENEMY_KINDS = [
  'rusher',
  'shooter',
  'brute',
  'shield-bearer',
  'venom-rusher',
  'bomber',
  'gale-shooter',
  'summoner',
  'iron-brute',
  'wraith',
  'frost-rusher',
  'hall-brute',
  'boss',
] as const
export type EnemyKind = (typeof ENEMY_KINDS)[number]

export const GROUNDS = ['concrete', 'tile', 'dirt', 'grass'] as const
export type Ground = (typeof GROUNDS)[number]

export const ROOM_KINDS = ['fight', 'boss'] as const
export type RoomKind = (typeof ROOM_KINDS)[number]

const place = z.tuple([z.number(), z.number()])
const polygon = z.array(place).min(3)

export const roomSchema = z.strictObject({
  version: z.literal(1),
  id: z.string().regex(/^[a-z0-9-]{1,40}$/),
  kind: z.enum(ROOM_KINDS),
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
  chest: z.strictObject({ at: place, turn: z.number() }).nullable(),
})

export type RoomJson = z.infer<typeof roomSchema>
export type Place = z.infer<typeof place>
