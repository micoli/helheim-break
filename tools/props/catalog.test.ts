import { describe, expect, it } from 'vitest'
import { HOUND } from '../../src/game/hound.ts'
import { HERO_MODELS } from '../../src/game/looks.ts'
import { PERSON } from '../../src/game/person.ts'
import { CHEST, PROPS } from '../../src/shared/room/catalog.ts'
import { ENEMY_KINDS } from '../../src/shared/room/schema.ts'
import { BOSS_NAMES } from '../../src/shared/world/bosses.ts'
import { WORN_SLOTS } from '../../src/shared/world/equipment.ts'
import { WEAPON_NAMES } from '../../src/shared/world/weapons.ts'
import { clipsOf } from './clips/index.ts'
import * as bosses from './models/bosses.ts'
import * as foes from './models/foes.ts'
import { MODELS } from './models.ts'

const extent = (name: string, axis: 0 | 1) => {
  const values = MODELS[name]!().flatMap(({ vertices }) => vertices.map((vertex) => vertex[axis]))
  return [Math.min(...values), Math.max(...values)] as const
}
// Its arm reaches over people.
const OVERHANGING = ['lamppost', 'iron-tree']
// The props of each stretch, and the one of the catalog they stand for.
const STAND_INS: Record<string, keyof typeof PROPS> = {
  'bridge-pillar': 'statue',
  'chain-coil': 'barrel',
  'bone-heap': 'rock',
  'serpent-totem': 'statue',
  'keel-ribs': 'logs',
  'rowing-bench': 'crate-long',
  nest: 'big-rock',
  'feather-cairn': 'rock',
  stalagmites: 'big-rock',
  'kennel-post': 'lamppost',
  'iron-tree': 'lamppost',
  'iron-stump': 'well',
  'gnawed-root': 'logs',
  'amber-knot': 'rock',
  'ice-shard': 'big-rock',
  'frozen-cask': 'barrel',
  'hall-pillar': 'statue',
  brazier: 'barrel',
}
const kebab = (name: string) => name.replace(/[A-Z]/g, (upper) => `-${upper.toLowerCase()}`)
const FOES = ['rusher', 'shooter', 'brute', 'whelp', ...Object.keys(foes).map(kebab)]
const BOSSES = ['garm', 'garm-unbound', ...Object.keys(bosses).map(kebab)]
const HEROES = Object.values(HERO_MODELS)
const HOUNDS = ['garm', 'garm-unbound', 'whelp']
const BEASTS = ['nidhogg', 'nidhogg-gorged', 'hraesvelg']
const bonesOf = (name: string) => new Set(MODELS[name]!().flatMap(({ node }) => (node ? [node.name] : [])))

describe('the models', () => {
  it('has one for each character, weapon, piece and prop', () => {
    for (const name of [
      ...HEROES,
      ...ENEMY_KINDS.filter((kind) => kind !== 'boss'),
      ...BOSS_NAMES,
      ...WEAPON_NAMES,
      ...WORN_SLOTS,
      ...Object.keys(PROPS),
      'chest',
    ])
      expect(MODELS[name], name).toBeDefined()
  })

  const footprints = [
    ...Object.entries(PROPS),
    ['chest', CHEST] as const,
    ...Object.entries(STAND_INS).map(([name, prop]) => [name, PROPS[prop]] as const),
  ]

  it('keeps props inside their footprint and near its size', () => {
    for (const [name, { width, depth }] of footprints) {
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

  it('gives characters every bone the game moves', () => {
    for (const name of [...HEROES, ...FOES, ...BOSSES].filter((each) => !BEASTS.includes(each)))
      expect([...bonesOf(name)], name).toEqual(expect.arrayContaining([...(HOUNDS.includes(name) ? HOUND : PERSON).joints]))
  })

  it('gives each enemy and each boss moves of its own', () => {
    for (const [names, least] of [
      [FOES, 2],
      [BOSSES, 3],
    ] as const)
      for (const name of names) {
        const clips = clipsOf(name).map((clip) => clip.name)
        expect(clips, name).toEqual(expect.arrayContaining(['idle', 'move']))
        expect(clips.length - 2, name).toBeGreaterThanOrEqual(least)
      }
  })

  it('only moves bones the model has', () => {
    for (const name of [...FOES, ...BOSSES]) {
      const bones = bonesOf(name)
      for (const clip of clipsOf(name)) for (const { bone } of clip.tracks) if (bone) expect(bones, `${name}, ${clip.name}`).toContain(bone)
    }
  })

  it('loops without a jump', () => {
    for (const name of [...FOES, ...BOSSES])
      for (const clip of clipsOf(name).filter((each) => ['idle', 'move'].includes(each.name)))
        for (const { path, values, bone } of clip.tracks) {
          const size = path === 'rotation' ? 4 : 3
          const [first, last] = [values.slice(0, size), values.slice(-size)]
          const gap =
            path === 'rotation'
              ? 1 - Math.abs(first.reduce((sum, value, i) => sum + value * last[i]!, 0))
              : Math.hypot(...first.map((value, i) => value - last[i]!))
          expect(gap, `${name}, ${clip.name}, ${bone ?? 'body'}`).toBeLessThan(0.02)
        }
  })
})
