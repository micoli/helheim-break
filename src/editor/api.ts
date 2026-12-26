import { type RoomJson, roomSchema } from '../shared/room/schema.ts'
import type { Draft } from '../shared/world/draft.ts'

const read = async (response: Response) => {
  const body = await response.json()
  if (!response.ok) throw new Error(body?.error ?? response.statusText)
  return body
}
const put = (path: string, body: RoomJson | Draft) => fetch(path, { method: 'PUT', body: JSON.stringify(body) }).then(read)

export const listRooms = (): Promise<string[]> => fetch('/api/rooms').then(read)
export const loadRoom = (id: string): Promise<RoomJson> =>
  fetch(`/api/rooms/${id}`)
    .then(read)
    .then((data) => roomSchema.parse(data))
export const saveRoom = (room: RoomJson) => put(`/api/rooms/${room.id}`, room)
export const shareDraft = (draft: Draft) => put('/api/draft', draft)
