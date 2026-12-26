import { describe, expect, it } from 'vitest'
import { PROPS } from '../../src/shared/room/catalog.ts'
import { ENEMY_KINDS } from '../../src/shared/room/schema.ts'
import { BOSS_NAMES } from '../../src/shared/world/bosses.ts'
import { WEAPON_NAMES } from '../../src/shared/world/weapons.ts'
import { MODELS } from './models.ts'

const extent = (name: string, axis: 0 | 1) => {
  const values = MODELS[name]!().flatMap(({ vertices }) => vertices.map((vertex) => vertex[axis]))
  return [Math.min(...values), Math.max(...values)] as const
}
// Its arm reaches over people.
const OVERHANGING = ['lamppost']

describe('the models', () => {
  it('has one for each character, weapon and prop', () => {
    for (const name of ['hero', ...ENEMY_KINDS.filter((kind) => kind !== 'boss'), ...BOSS_NAMES, ...WEAPON_NAMES, ...Object.keys(PROPS)])
      expect(MODELS[name], name).toBeDefined()
  })

  it('keeps props inside their footprint and near its size', () => {
    for (const [name, { width, depth }] of Object.entries(PROPS)) {
      if (OVERHANGING.includes(name)) continue
      for (const [axis, size] of [
        [0, width],
        [1, depth],
      ] as const) {
        // biome-ignore format: axes
        const [from, to] = extent(name, axis)
        expect(Math.max(-from, to), `${name} on axis ${axis}`).toBeLessThan(size / 2 + 0.12)
        expect(to - from, `${name} on axis ${axis}`).toBeGreaterThan(size * 0.7)
      }
    }
  })
})
