import { compileRoom, type Room } from '../shared/room/compile.ts'
import type { RoomJson } from '../shared/room/schema.ts'

const rooms = new WeakMap<RoomJson, Room>()

// A room never changes in a fight, and the ways found in it serve the next one.
export const compiled = (json: RoomJson): Room => {
  const known = rooms.get(json)
  if (known) return known
  const room = compileRoom(json)
  rooms.set(json, room)
  return room
}
