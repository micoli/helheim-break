import { z } from 'zod'
import { COMFORTS } from '../shared/world/comforts.ts'
import { STRETCHES } from '../shared/world/gates.ts'
import { GIFTS } from '../shared/world/gifts.ts'
import type { Profile } from '../shared/world/profile.ts'
import { UNLOCK_IDS } from '../shared/world/unlocks.ts'

const count = z.number().int().min(0)

const stepsSchema = <Id extends string>(wares: Record<Id, { prices: readonly number[] }>) =>
  z.strictObject(
    Object.fromEntries(Object.entries<{ prices: readonly number[] }>(wares).map(([id, { prices }]) => [id, count.max(prices.length)])),
  ) as unknown as z.ZodType<Record<Id, number>>

export const giftsSchema = stepsSchema(GIFTS)

export const unlocksSchema = z.array(z.enum(UNLOCK_IDS)).refine((ids) => new Set(ids).size === ids.length)

export const profileSchema: z.ZodType<Profile> = z.object({
  version: z.literal(1),
  ashes: count,
  gifts: giftsSchema,
  comforts: stepsSchema(COMFORTS),
  unlocks: unlocksSchema,
  gate: z.number().int().min(1).max(STRETCHES),
  credited: z.object({ run: z.number(), floor: z.number().int().min(1), ashes: count }).nullable(),
})
