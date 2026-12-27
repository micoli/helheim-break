import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { PROPS, type PropName } from '../shared/room/catalog.ts'
import { BOSS_NAMES, BOSSES } from '../shared/world/bosses.ts'
import { FLOORS } from '../shared/world/fight.ts'
import { firstFloorOf, STRETCHES } from '../shared/world/gates.ts'
import { type CommonKind, ENEMIES, type MoveName, moveOf } from '../shared/world/rules.ts'
import { AMBIENCES } from '../sound/ambiences.ts'
import { GESTURES, type Gesture, type Gestures, RAGES } from './gestures.ts'
import { FOE_MODELS, lookOf } from './looks.ts'
import { SCENERIES, sceneryOf } from './scenery.ts'
import { USED_MODELS } from './usedModels.ts'

const KINDS = Object.keys(ENEMIES) as CommonKind[]
const STRETCH_NUMBERS = Array.from({ length: STRETCHES }, (_, i) => i + 1)

const clipsIn = (model: string): string[] => {
  const file = readFileSync(`public/models/${model}.glb`)
  const { animations = [] } = JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)).toString()) as { animations?: { name: string }[] }
  return animations.map(({ name }) => name)
}

const movesOf = (kind: CommonKind): MoveName[] => {
  const { near, far, calls } = ENEMIES[kind]
  return [near, far, calls?.move].filter((move) => move !== undefined)
}

describe('the scenery of a stretch', () => {
  it('is one of its own', () => {
    expect(SCENERIES).toHaveLength(STRETCHES)
    expect(AMBIENCES).toHaveLength(STRETCHES)
    for (const pick of [
      ({ colours }: (typeof SCENERIES)[number]) => colours,
      ({ light }: (typeof SCENERIES)[number]) => light,
      ({ grounds }: (typeof SCENERIES)[number]) => grounds,
    ])
      expect(new Set(SCENERIES.map((scenery) => JSON.stringify(pick(scenery)))).size).toBe(STRETCHES)
    expect(new Set(AMBIENCES.map((ambience) => JSON.stringify(ambience))).size).toBe(STRETCHES)
  })

  it('has two looks and two props of its own past the first', () => {
    for (const { looks, props } of SCENERIES.slice(1)) {
      expect(Object.keys(looks)).toHaveLength(2)
      expect(Object.keys(props)).toHaveLength(2)
      for (const prop of Object.keys(props)) expect(PROPS[prop as PropName]).toBeDefined()
    }
  })

  it('only gives a kind a model that is known', () => {
    for (const stretch of STRETCH_NUMBERS)
      for (const [kind, model] of Object.entries(sceneryOf(stretch).looks))
        expect(lookOf({ kind: kind as CommonKind, boss: null }, firstFloorOf(stretch)).model).toBe(model)
  })
})

describe('the looks', () => {
  it('are all among the models the game may load', () => {
    for (let floor = 1; floor <= FLOORS; floor++)
      for (const kind of KINDS) expect(USED_MODELS).toContain(lookOf({ kind, boss: null }, floor).model)
    for (const model of FOE_MODELS) expect(USED_MODELS).toContain(model)
  })

  it('have a clip for each gesture, and for standing and walking', () => {
    for (const [model, gestures] of Object.entries(GESTURES)) {
      const clips = clipsIn(model)
      expect(clips, model).toEqual(expect.arrayContaining(['idle', 'move']))
      for (const { clip, after } of Object.values<Gesture>(gestures))
        for (const name of [clip, after]) if (name) expect(clips, model).toContain(name)
    }
    for (const [model, clip] of Object.entries(RAGES)) expect(clipsIn(model), model).toContain(clip)
  })

  it('show every move but charges by a gesture', () => {
    const missing = (gestures: Gestures, moves: readonly MoveName[]) => moves.filter((move) => !gestures[move] && !moveOf(move).charge)
    for (const stretch of STRETCH_NUMBERS)
      for (const kind of KINDS) {
        const look = lookOf({ kind, boss: null }, firstFloorOf(stretch))
        if (!look.posed) expect(missing(GESTURES[look.model], movesOf(kind)), look.model).toEqual([])
      }
    for (const boss of BOSS_NAMES) {
      const look = lookOf({ kind: 'boss', boss }, 1)
      const { calm, enraged, opening } = BOSSES[boss]
      const moves = [...calm.near, ...calm.far, ...enraged.near, ...enraged.far, opening].flat()
      if (!look.posed) expect(missing(GESTURES[look.model], moves), boss).toEqual([])
    }
  })
})
