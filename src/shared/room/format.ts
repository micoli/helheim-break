import type { RoomJson } from './schema.ts'

// One line per element, for readable diffs.
export const formatRoom = (room: RoomJson): string => {
  const lines = Object.entries(room).map(([key, value]) => {
    if (!Array.isArray(value) || !value.length || typeof value[0] === 'number') return `  ${JSON.stringify(key)}: ${JSON.stringify(value)}`
    return `  ${JSON.stringify(key)}: [\n${value.map((each) => `    ${JSON.stringify(each)}`).join(',\n')}\n  ]`
  })
  return `{\n${lines.join(',\n')}\n}\n`
}
