import { z } from 'zod'
import { BOSS_NAMES } from '../shared/world/bosses.ts'
import { CLASS_NAMES } from '../shared/world/classes.ts'
import { COMFORTS } from '../shared/world/comforts.ts'
import { ENDINGS, type Facts } from '../shared/world/facts.ts'
import { FLOORS } from '../shared/world/fight.ts'
import { STRETCHES } from '../shared/world/gates.ts'
import { GIFTS } from '../shared/world/gifts.ts'
import type { Profile } from '../shared/world/profile.ts'
import { ENEMIES } from '../shared/world/rules.ts'
import type { Foe } from '../shared/world/state.ts'
import { UNLOCK_IDS } from '../shared/world/unlocks.ts'

const count = z.number().int().min(0)

const stepsSchema = <Id extends string>(wares: Record<Id, { prices: readonly number[] }>) =>
  z.strictObject(
    Object.fromEntries(Object.entries<{ prices: readonly number[] }>(wares).map(([id, { prices }]) => [id, count.max(prices.length)])),
  ) as unknown as z.ZodType<Record<Id, number>>

export const giftsSchema = stepsSchema(GIFTS)

export const unlocksSchema = z.array(z.enum(UNLOCK_IDS)).refine((ids) => new Set(ids).size === ids.length)

const classSchema = z.enum(CLASS_NAMES)

const foeSchema = z.enum([...Object.keys(ENEMIES), ...BOSS_NAMES] as Foe[])

const factsSchema: z.ZodType<Facts> = z.object({
  runs: z.partialRecord(classSchema, count),
  deaths: count,
  surrenders: count,
  slainBy: z.partialRecord(foeSchema, count),
  beaten: z.partialRecord(z.enum(BOSS_NAMES), count),
  reached: count.max(FLOORS),
  escaped: z.array(classSchema).refine((names) => new Set(names).size === names.length),
  last: z
    .object({ class: classSchema, floor: count.min(1).max(FLOORS), ending: z.enum(ENDINGS), slainBy: foeSchema.nullable() })
    .nullable(),
})

export const profileSchema: z.ZodType<Profile> = z.object({
  version: z.literal(2),
  ashes: count,
  gifts: giftsSchema,
  comforts: stepsSchema(COMFORTS),
  unlocks: unlocksSchema,
  gate: z.number().int().min(1).max(STRETCHES),
  credited: z.object({ run: z.number(), floor: z.number().int().min(1), ashes: count }).nullable(),
  facts: factsSchema,
  told: z.array(z.string()),
})
