import { describe, expect, it } from 'vitest'
import { distance } from '../geometry/polygon.ts'
import { compileRoom, isFree } from '../room/compile.ts'
import { ROOMS } from '../room/rooms.ts'
import { BOSS_NAMES, BOSSES, bossOn } from './bosses.ts'
import { createEnemy } from './enemy.ts'
import { BOSS_FLOOR, FLOORS, fightOf } from './fight.ts'
import { dropOf } from './hacksilver.ts'
import { hurtEnemy } from './harm.ts'
import { sheetOf } from './hero.fixture.ts'
import { createHero } from './hero.ts'
import { IDLE } from './intent.ts'
import { HERO, type MoveName, moveOf, RAGE, STEP } from './rules.ts'
import type { GameEvent, World } from './state.ts'
import { createWorld, stepWorld } from './world.ts'

const ROOM = compileRoom(ROOMS.find(({ kind }) => kind === 'boss')!)

const meet = (hero: { x: number; y: number }, move?: MoveName) => {
  const world = createWorld([createHero(hero, sheetOf())], fightOf({ state: 1 }, BOSS_FLOOR, 'boss'), {
    state: 1,
  })
  const garm = createEnemy(world, 'boss', { x: 0, y: 0 }, 0)
  Object.assign(garm, { state: 'moving', cooldown: 0, next: move ? [move] : [] })
  world.enemies.push(garm)
  return { world, garm }
}
const play = (world: World, seconds: number, onStep?: () => void): GameEvent[] =>
  Array.from({ length: Math.round(seconds / STEP) }, () => {
    stepWorld(world, ROOM, [IDLE])
    onStep?.()
    return world.events
  }).flat()
const isHurt = ({ heroes }: World) => heroes[0]!.health < HERO.health

describe('bosses', () => {
  it('are found by floor, whatever the floor', () => {
    expect([10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(bossOn)).toEqual([...BOSS_NAMES])
    for (let floor = 1; floor <= FLOORS; floor++) expect(BOSSES[bossOn(floor)]).toBeDefined()
  })

  it('come back in a stronger form, with moves of their own', () => {
    const movesOf = (name: keyof typeof BOSSES) => {
      const { calm, enraged, opening } = BOSSES[name]
      return new Set([...calm.near, ...calm.far, ...enraged.near, ...enraged.far, opening].flat())
    }
    for (const [first, again] of [
      ['garm', 'garm-unbound'],
      ['modgud', 'modgud-doubled'],
      ['nidhogg', 'nidhogg-gorged'],
      ['hrym', 'hrym-rimed'],
    ] as const) {
      expect(BOSSES[again].health).toBeGreaterThan(BOSSES[first].health)
      const known = movesOf(first)
      expect([...movesOf(again)].filter((move) => !known.has(move)).length, again).toBeGreaterThanOrEqual(2)
    }
  })

  it('announce every move long enough to be read, even enraged', () => {
    for (const { calm, enraged, opening } of Object.values(BOSSES)) {
      for (const move of [...calm.near, ...calm.far].flat()) expect(moveOf(move).warning, move).toBeGreaterThanOrEqual(0.7)
      for (const move of [...enraged.near, ...enraged.far, opening].flat())
        expect(moveOf(move).warning * RAGE.haste, move).toBeGreaterThanOrEqual(0.54)
    }
  })
})

describe('Garm', () => {
  it('leaps to the place he warned of, where his target was', () => {
    const { world, garm } = meet({ x: 6, y: 0 }, 'leap')
    play(world, 0.8)
    const aim = { ...garm.aim! }
    expect(distance(aim, world.heroes[0]!)).toBeLessThan(0.2)
    world.heroes[0]!.y = 4
    play(world, 0.3)
    expect(distance(garm, aim)).toBeLessThan(1e-6)
    expect(isHurt(world)).toBe(false)
  })

  it('never leaps into a wall nor a pillar, nor over one', () => {
    for (const hero of [
      { x: 10.6, y: 0 },
      { x: 7.4, y: 7.4 },
      { x: -4, y: 6.2 },
    ]) {
      const { world, garm } = meet(hero, 'leap')
      play(world, 1.3, () => expect(isFree(ROOM, garm, garm.radius - 1e-3)).toBe(true))
    }
  })

  it('whirls his chain around him, but spares whoever stands against him', () => {
    const [close, far] = [meet({ x: 1.5, y: 0 }, 'whirl'), meet({ x: 3.5, y: 0 }, 'whirl')]
    for (const { world } of [close, far]) play(world, 1.05)
    expect([isHurt(close.world), isHurt(far.world)]).toEqual([false, true])
  })

  it('is stunned by the wall he rushes into, and forgets what he meant to do next', () => {
    const { world, garm } = meet({ x: 10, y: 0 }, 'rush')
    garm.next.push('leap')
    garm.x = 4
    play(world, 0.9)
    world.heroes[0]!.y = 5
    expect(play(world, 0.5).some(({ type }) => type === 'crashed')).toBe(true)
    expect([garm.state, garm.next]).toEqual(['stunned', []])
  })

  it('howls for rushers as soon as he is enraged', () => {
    const { world, garm } = meet({ x: 1.6, y: 0 })
    garm.cooldown = 99
    garm.health = garm.maxHealth / 2 + 5
    stepWorld(world, ROOM, [{ ...IDLE, attack: true }])
    const moves = play(world, 3).flatMap((event) => (event.type === 'warning' && event.id === garm.id ? [event.move] : []))
    expect([garm.enraged, moves[0]]).toEqual([true, 'howl'])
    expect(world.enemies.filter(({ kind }) => kind === 'rusher')).toHaveLength(3)
  })

  it('gives hacksilver, unlike those he calls', () => {
    const { world, garm } = meet({ x: 1.6, y: 0 }, 'howl')
    play(world, 1.3)
    const called = world.enemies.filter(({ kind }) => kind === 'rusher')
    expect(called).toHaveLength(3)
    hurtEnemy(world, world.heroes[0]!, called[0]!, { damage: 999, push: 0, weight: 0, strong: false, source: 'attack' })
    expect([world.kills, world.hacksilver]).toEqual([1, 0])
    hurtEnemy(world, world.heroes[0]!, garm, { damage: 9999, push: 0, weight: 0, strong: false, source: 'attack' })
    expect(world.enemies).toEqual([])
    expect(world.hacksilver).toBe(dropOf('boss', BOSS_FLOOR))
  })

  it('chains his moves without a rest once enraged, and never when calm', () => {
    const lengths = (['calm', 'enraged'] as const).map((temper) =>
      Math.max(...[BOSSES.garm[temper].near, BOSSES.garm[temper].far].flat().map((chain) => chain.length)),
    )
    expect(lengths).toEqual([1, 3])
    const { world, garm } = meet({ x: 1.5, y: 0 }, 'whirl')
    garm.next.push('bite')
    const { warning, lasts, recovery } = moveOf('whirl')
    const struck = play(world, warning + lasts + recovery).filter(({ type }) => type === 'warning')
    expect(struck).toHaveLength(2)
  })
})
