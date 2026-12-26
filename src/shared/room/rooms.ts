import { type RoomJson, roomSchema } from './schema.ts'

const files = import.meta.glob<{ default: unknown }>('./rooms/*.json', { eager: true })

export const ROOMS: RoomJson[] = Object.values(files).map((file) => roomSchema.parse(file.default))
