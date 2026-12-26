import { z } from 'zod'
import { roomSchema } from '../room/schema.ts'
import { FLOORS } from './fight.ts'

// A room tried from the editor, and the floor it is tried on.
export const draftSchema = z.strictObject({ room: roomSchema, floor: z.number().int().min(1).max(FLOORS) })
export type Draft = z.infer<typeof draftSchema>
