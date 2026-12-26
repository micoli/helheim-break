import { describe, expect, it } from 'vitest'
import { compileRoom, type Room } from '../room/compile.ts'
import type { EnemyKind, RoomJson } from '../room/schema.ts'
import { createEnemy } from './enemy.ts'
import { type Fight, fightOf } from './fight.ts'
import { createHero } from './hero.ts'
import { IDLE, type Intent } from './intent.ts'
import { DASH, ENEMIES, HERO, MOVES, SPECIAL, STEP } from './rules.ts'
import type { GameEvent, World } from './state.ts'
import type { UpgradeId } from './upgrades.ts'
import { createWorld, doorReached, stepWorld } from './world.ts'

const JSON_ROOM: RoomJson = {
  version: 1,
  id: 'test',
  kind: 'fight',
  seed: null,
  edited: false,
  ground: 'dirt',
  floors: [
    [
      [-10, -10],
      [10, -10],
      [10, 10],
      [-10, 10],
    ],
  ],
  pits: [
    [
      [4, -2],
      [6, -2],
      [6, 2],
      [4, 2],
    ],
  ],
  blocks: [],
  props: [],
  entry: [0, 0],
  doors: [
    { from: [-6, -10], to: [-4, -10] },
    { from: [4, -10], to: [6, -10] },
  ],
  spawns: [[-8, 8]],
}
const ROOM = compileRoom(JSON_ROOM)
const FIGHT: Fight = { waves: [{ rusher: 1 }, { rusher: 1 }], health: 1, damage: 1 }

const setUp = (upgrades: UpgradeId[] = [], fight = FIGHT) => {
  const world = createWorld([createHero(ROOM.entry, HERO.health, upgrades, 0)], fight, { state: 1 })
  // No wave comes unless asked for.
  world.untilWave = Infinity
  return world
}
const enemyAt = (world: World, kind: EnemyKind, x: number, y: number) => {
  const enemy = createEnemy(world, kind, { x, y }, 0)
  enemy.state = 'moving'
  enemy.cooldown = 99
  world.enemies.push(enemy)
  return enemy
}
const play = (world: World, seconds: number, intent: Partial<Intent> = {}, room: Room = ROOM): GameEvent[] => {
  const events: GameEvent[] = []
  for (let i = 0; i < Math.round(seconds / STEP); i++) {
    const pressed = i === 0 ? {} : { dash: false, special: false }
    stepWorld(world, room, [{ ...IDLE, ...intent, ...pressed }])
    events.push(...world.events)
  }
  return events
}

describe('the hero', () => {
  it('walks at their pace and stops at walls', () => {
    const world = setUp()
    play(world, 1, { move: { x: -1, y: 0 } })
    expect(world.heroes[0]!.x).toBeCloseTo(-HERO.speed, 1)
    play(world, 5, { move: { x: -1, y: 0 } })
    expect(world.heroes[0]!.x).toBeCloseTo(-10 + HERO.radius, 2)
  })

  it('cannot walk over a pit but dashes over it', () => {
    const world = setUp()
    play(world, 3, { move: { x: 1, y: 0 } })
    expect(world.heroes[0]!.x).toBeCloseTo(4 - HERO.radius, 2)
    play(world, 0.3, { move: { x: 1, y: 0 }, dash: true })
    expect(world.heroes[0]!.x).toBeGreaterThan(6)
  })

  it('does not dash into a pit they cannot cross', () => {
    const world = setUp()
    world.heroes[0]!.x = 1.5
    play(world, DASH.seconds, { move: { x: 1, y: 0 }, dash: true })
    expect(world.heroes[0]!.x).toBeLessThanOrEqual(4 - HERO.radius + 1e-6)
  })

  it('chains three blows, the last one stronger', () => {
    const world = setUp()
    enemyAt(world, 'boss', 1.6, 0)
    const hits = play(world, 1, { attack: true }).filter((event) => event.type === 'enemy-hit')
    expect(hits.slice(0, 3).map(({ strong }) => strong)).toEqual([false, false, true])
    expect(hits[2]!.damage).toBeGreaterThan(hits[0]!.damage)
  })

  it('strikes the enemy near the direction of the stick, or where the mouse points', () => {
    const world = setUp()
    enemyAt(world, 'boss', 1.2, 1.2)
    expect(play(world, 0.2, { attack: true, move: { x: 1, y: 0 } }).some(({ type }) => type === 'enemy-hit')).toBe(true)
    const other = setUp()
    enemyAt(other, 'boss', 1.8, 0)
    expect(play(other, 0.2, { attack: true, aim: Math.PI }).some(({ type }) => type === 'enemy-hit')).toBe(false)
  })

  it('hits all around with the special, which then recharges', () => {
    const world = setUp()
    enemyAt(world, 'boss', 2, 0)
    enemyAt(world, 'brute', -2, 0)
    expect(play(world, 0.5, { special: true }).filter(({ type }) => type === 'enemy-hit')).toHaveLength(2)
    expect(play(world, 0.5, { special: true }).filter(({ type }) => type === 'special')).toHaveLength(0)
    play(world, SPECIAL.recharge)
    expect(play(world, 0.5, { special: true }).filter(({ type }) => type === 'special')).toHaveLength(1)
  })

  it('has as many dashes as their upgrades give', () => {
    const dashesOf = (upgrades: UpgradeId[]) => {
      const world = setUp(upgrades)
      const first = play(world, 0.25, { dash: true, move: { x: 0, y: 1 } })
      const second = play(world, 0.25, { dash: true, move: { x: 0, y: -1 } })
      return [...first, ...second].filter(({ type }) => type === 'dash').length
    }
    expect(dashesOf([])).toBe(1)
    expect(dashesOf(['double'])).toBe(2)
  })

  it('comes back once with the revival', () => {
    const world = setUp(['revival'])
    world.heroes[0]!.health = 1
    const rusher = enemyAt(world, 'rusher', 1.2, 0)
    rusher.cooldown = 0
    expect(play(world, 1.2).some(({ type }) => type === 'hero-revived')).toBe(true)
    world.heroes[0]!.health = 1
    play(world, 5)
    expect(world.phase).toBe('lost')
  })
})

describe('enemies', () => {
  it('announce a blow before it lands', () => {
    const world = setUp()
    enemyAt(world, 'rusher', 1.2, 0).cooldown = 0
    expect(play(world, 0.3).map(({ type }) => type)).toEqual(['warning'])
    expect(play(world, 0.5).some(({ type }) => type === 'hero-hit')).toBe(true)
    expect(world.heroes[0]!.health).toBeLessThan(HERO.health)
  })

  it('miss a hero who dashes through', () => {
    const world = setUp()
    enemyAt(world, 'rusher', 1.2, 0).cooldown = 0
    play(world, 0.45)
    play(world, 0.4, { dash: true, move: { x: -1, y: 0 } })
    expect(world.heroes[0]!.health).toBe(HERO.health)
  })

  it('are stunned when a charge ends in a wall', () => {
    const world = setUp()
    world.heroes[0]!.x = -9
    enemyAt(world, 'brute', -5, 0).cooldown = 0
    const seen = play(world, 0.7)
    world.heroes[0]!.y = 5
    expect([...seen, ...play(world, 1)].some(({ type }) => type === 'crashed')).toBe(true)
  })

  it('have the health and damage of the floor, and warnings as long as anywhere', () => {
    const blowOn = (floor: number) => {
      const fight = fightOf({ state: 1 }, floor, 'fight')
      const world = setUp([], fight)
      const rusher = enemyAt(world, 'rusher', 1.2, 0)
      rusher.cooldown = 0
      expect(rusher.health).toBeCloseTo(ENEMIES.rusher.health * fight.health)
      const steps: GameEvent[][] = Array.from({ length: 60 }, () => play(world, STEP))
      const stepOf = (type: GameEvent['type']) => steps.findIndex((events) => events.some((event) => event.type === type))
      expect(HERO.health - world.heroes[0]!.health).toBeCloseTo(MOVES.slash.damage * fight.damage)
      return stepOf('struck') - stepOf('warning')
    }
    expect(blowOn(1)).toBeGreaterThanOrEqual(MOVES.slash.warning / STEP)
    expect(blowOn(100)).toBe(blowOn(1))
  })

  it('make the boss rage at half health', () => {
    const world = setUp()
    const boss = enemyAt(world, 'boss', 1.6, 0)
    boss.health = 705
    expect(play(world, 0.5, { attack: true }).some(({ type }) => type === 'enraged')).toBe(true)
    expect(boss.enraged).toBe(true)
  })
})

describe('the fight', () => {
  it('sends the next wave once the last is beaten, then opens the doors', () => {
    const world = setUp()
    world.untilWave = 0
    play(world, 0.1)
    expect([world.waves, world.enemies.length]).toEqual([1, 1])
    world.enemies = []
    play(world, 1)
    expect([world.waves, world.enemies.length]).toEqual([2, 1])
    world.enemies = []
    expect(play(world, 0.1).some(({ type }) => type === 'cleared')).toBe(true)
    expect(doorReached(world, ROOM)).toBeNull()
    Object.assign(world.heroes[0]!, { x: 5, y: -9.5 })
    expect(doorReached(world, ROOM)).toBe(1)
  })

  it('goes the same way from the same start', () => {
    const fight = () => {
      const world = setUp()
      world.untilWave = 0
      play(world, 6, { attack: true })
      return JSON.stringify(world)
    }
    expect(fight()).toBe(fight())
  })
})
