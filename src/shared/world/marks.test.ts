import { describe, expect, it } from 'vitest'
import { compileRoom } from '../room/compile.ts'
import { ROOMS } from '../room/rooms.ts'
import type { EnemyKind } from '../room/schema.ts'
import { ALONE, COMBINATION_NAMES, COMBINATIONS, combinationOf, ELEMENTS, type Element, MARK } from './elements.ts'
import { createEnemy } from './enemy.ts'
import { hurtEnemy, hurtHero } from './harm.ts'
import { carrying, sheetOf } from './hero.fixture.ts'
import { createHero } from './hero.ts'
import { IDLE } from './intent.ts'
import { ITEM_IDS, itemOf, takeItem } from './items.ts'
import { putMark } from './marking.ts'
import { HERO, STEP } from './rules.ts'
import type { Enemy, GameEvent, HeroSheet, World } from './state.ts'
import { statsOf } from './stats.ts'
import { createWorld, stepWorld } from './world.ts'

const ROOM = compileRoom(ROOMS.find(({ kind }) => kind === 'boss')!)

const setUp = (sheet: Partial<HeroSheet> = {}) => {
  const world = createWorld(
    [createHero({ x: 0, y: 0 }, sheetOf(sheet))],
    { floor: 1, waves: [{ rusher: 1 }], boss: 'garm', health: 1, damage: 1 },
    { state: 2 },
  )
  world.untilWave = Infinity
  return { world, hero: world.heroes[0]! }
}
const enemyAt = (world: World, x: number, y: number, kind: EnemyKind = 'brute'): Enemy => {
  const enemy = Object.assign(createEnemy(world, kind, { x, y }, 0), {
    state: 'moving' as const,
    cooldown: 99,
    health: 500,
    maxHealth: 500,
  })
  world.enemies.push(enemy)
  return enemy
}
const play = (world: World, seconds: number): GameEvent[] =>
  Array.from({ length: Math.round(seconds / STEP) }, () => {
    stepWorld(world, ROOM, [IDLE])
    return world.events
  }).flat()

const combined = (kind: (typeof COMBINATION_NAMES)[number], on: EnemyKind = 'brute') => {
  const { world, hero } = setUp({ health: 50 })
  const [enemy, near, far] = [enemyAt(world, 2, 0, on), enemyAt(world, 3.5, 0), enemyAt(world, -8, 0)]
  const [first, second] = COMBINATIONS[kind].elements
  putMark(world, 0, enemy, first)
  putMark(world, 0, enemy, second)
  const events = play(world, STEP)
  return { world, hero, enemy, near, far, events, lost: (each: Enemy) => 500 - each.health }
}

describe('an element alone', () => {
  const marked = (element: Element) => {
    const { world, hero } = setUp()
    const enemy = enemyAt(world, 5, 0)
    putMark(world, 0, enemy, element)
    return { world, hero, enemy }
  }

  it('burns, slows, lays open or bleeds, for a while', () => {
    const fire = marked('fire')
    play(fire.world, MARK.seconds + 0.1)
    expect(500 - fire.enemy.health).toBeCloseTo((MARK.seconds / ALONE.fire.every) * ALONE.fire.damage)
    expect(fire.enemy.marks).toEqual([])
    const frost = marked('frost')
    play(frost.world, STEP)
    expect(frost.enemy.pace).toBe(ALONE.frost.pace)
    const strike = { damage: 10, push: 0, weight: 0, strong: false, source: 'combination' as const }
    const lightning = marked('lightning')
    hurtEnemy(lightning.world, lightning.hero, lightning.enemy, strike)
    expect(500 - lightning.enemy.health).toBeCloseTo(10 * ALONE.lightning.taken)
    const blood = marked('blood')
    blood.hero.health = 50
    hurtEnemy(blood.world, blood.hero, blood.enemy, { ...strike, damage: 999 })
    expect(blood.hero.health).toBe(50 + ALONE.blood.perKill)
  })
})

describe('combinations', () => {
  it('exist for each of the six pairs, one of its own', () => {
    const pairs = ELEMENTS.flatMap((a, i) => ELEMENTS.slice(i + 1).map((b) => combinationOf(a, b)))
    expect(new Set(pairs.map(({ kind }) => kind)).size).toBe(6)
    expect(COMBINATION_NAMES).toHaveLength(6)
    for (const { elements } of pairs) expect(combinationOf(elements[1], elements[0])).toBe(combinationOf(...elements))
  })

  it('are told, use up both elements, and leave the enemy free of any for a while', () => {
    for (const kind of COMBINATION_NAMES) {
      const { world, enemy, events } = combined(kind)
      expect(events, kind).toContainEqual(expect.objectContaining({ type: 'combined', kind, id: enemy.id }))
      expect(enemy.marks).toEqual([])
      putMark(world, 0, enemy, 'fire')
      expect(enemy.marks).toEqual([])
    }
  })

  it('each do something else', () => {
    const shatter = combined('shatter')
    expect([shatter.lost(shatter.near), shatter.lost(shatter.far)]).toEqual([COMBINATIONS.shatter.damage, 0])
    const wildfire = combined('wildfire')
    expect(wildfire.events.some(({ type }) => type === 'leapt')).toBe(true)
    expect(wildfire.near.marks.map(({ element }) => element)).toEqual(['fire'])
    const thermal = combined('thermal')
    expect(thermal.lost(thermal.near)).toBe(0)
    expect(thermal.lost(thermal.enemy)).toBe(COMBINATIONS.thermal.damage)
    const boil = combined('boil')
    expect(boil.lost(boil.enemy)).toBe(COMBINATIONS.boil.damage + COMBINATIONS.boil.most)
    const hold = combined('hold')
    expect(hold.enemy).toMatchObject({ state: 'stunned', stun: COMBINATIONS.hold.seconds })
    const drain = combined('drain')
    expect(drain.hero.health).toBe(50 + COMBINATIONS.drain.heal)
  })

  it('do not come from an enemy that another one has just beaten', () => {
    const { world } = setUp()
    const [first, second] = [enemyAt(world, 2, 0), enemyAt(world, 3, 0)]
    second.health = 1
    for (const enemy of [first, second]) for (const element of COMBINATIONS.shatter.elements) putMark(world, 0, enemy, element)
    const events = play(world, STEP)
    expect(events.filter(({ type }) => type === 'combined')).toHaveLength(1)
    expect(500 - first.health).toBeCloseTo(COMBINATIONS.shatter.damage)
  })

  it('never hold a boss, but hurt it more', () => {
    const { enemy, lost } = combined('hold', 'boss')
    expect(enemy.state).not.toBe('stunned')
    expect(lost(enemy)).toBe(COMBINATIONS.hold.bossDamage)
  })
})

describe('what a hero carries', () => {
  it('puts its element by its trigger only', () => {
    const { world, hero } = setUp({ equipment: carrying('sharp', 'wide') })
    const enemy = enemyAt(world, 5, 0)
    const strike = { damage: 1, push: 0, weight: 0, strong: false }
    hurtEnemy(world, hero, enemy, { ...strike, source: 'dash' })
    expect(enemy.marks).toEqual([])
    hurtEnemy(world, hero, enemy, { ...strike, source: 'attack' })
    expect(enemy.marks.map(({ element }) => element)).toEqual(['fire'])
    hurtEnemy(world, hero, enemy, { ...strike, source: 'special' })
    expect(play(world, STEP)).toContainEqual(expect.objectContaining({ type: 'combined', kind: 'thermal' }))
  })

  it('puts it on those around a hero who takes a blow', () => {
    const { world } = setUp({ equipment: carrying('armour') })
    const [near, far] = [enemyAt(world, 2, 0), enemyAt(world, 9, 0)]
    hurtHero(world, 0, 5, 'brute')
    expect([near.marks.length, far.marks.length]).toEqual([1, 0])
  })
})

describe('floor items', () => {
  it('are at least eight, act at once and add up', () => {
    expect(ITEM_IDS.length).toBeGreaterThanOrEqual(8)
    for (const id of ITEM_IDS.filter((each) => !itemOf(each).shield)) {
      const { hero } = setUp()
      const { elements: _, ...bare } = statsOf(hero)
      takeItem(hero, id)
      const { elements: __, ...once } = statsOf(hero)
      takeItem(hero, id)
      const { elements: ___, ...twice } = statsOf(hero)
      expect(once, id).not.toEqual(bare)
      expect(twice, id).not.toEqual(once)
    }
  })

  it('hold a shield that absorbs three blows', () => {
    const { world, hero } = setUp()
    takeItem(hero, 'oak-shield')
    for (let i = 0; i < 3; i++) {
      hero.safe = 0
      hurtHero(world, 0, 30, 'brute')
    }
    expect([hero.health, hero.shield]).toEqual([HERO.health, 0])
    hero.safe = 0
    hurtHero(world, 0, 30, 'brute')
    expect(hero.health).toBe(HERO.health - 30)
  })
})
