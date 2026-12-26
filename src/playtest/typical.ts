import { type Attributes, BERSERKER } from '../shared/world/attributes.ts'
import { HALT } from '../shared/world/rules.ts'

// Half of the points where the class is best, the others shared out.
const ORDER = ['strength', 'speed', 'strength', 'dexterity', 'strength', 'magic'] as const

// Those of a berserker who climbed there from the first floor.
export const typicalAttributes = (floor: number): Attributes => {
  const attributes = { ...BERSERKER }
  for (let i = 0; i < (floor - 1) * HALT.points; i++) attributes[ORDER[i % ORDER.length]!]++
  return attributes
}
