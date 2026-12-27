import { describe, expect, it } from 'vitest'
import { compileRoom } from '../room/compile.ts'
import type { EnemyKind, RoomJson } from '../room/schema.ts'
import { createEnemy } from './enemy.ts'
import type { Fight } from './fight.ts'
import { hurtEnemy } from './harm.ts'
import { layHazard } from './hazard.ts'
import { sheetOf } from './hero.fixture.ts'
import { createHero } from './hero.ts'
import { IDLE, type Intent } from './intent.ts'
import { CHILLED, ENEMIES, HERO, MOVES, type MoveName, STEP } from './rules.ts'
import type { Enemy, GameEvent, World } from './state.ts'
import { createWorld, stepWorld } from './world.ts'

const ROOM = compileRoom({
  version: 1,
  id: 'hall',
  kind: 'fight',
  seed: 1,
  edited: true,
  ground: 'dirt',
  floors: [
    [
      [-12, -12],
      [12, -12],
      [12, 12],
      [-12, 12],
    ],
  ],
  pits: [],
  blocks: [],
  props: [],
  entry: [0, 0],
  doors: [],
  spawns: [
    [10, 10],
    [-10, 10],
    [10, -10],
    [-10, -10],
  ],
  chest: null,
} satisfies RoomJson)
const FIGHT: Fight = { floor: 1, waves: [{ rusher: 1 }], boss: 'garm', health: 1, damage: 1 }

const meet = (kind: EnemyKind, x: number, move?: MoveName) => {
  const world = createWorld([createHero({ x: 0, y: 0 }, sheetOf({ health: 100 }))], FIGHT, { state: 1 })
  const enemy = createEnemy(world, kind, { x, y: 0 }, Math.PI)
  Object.assign(enemy, { state: move ? 'warning' : 'moving', move: move ?? null, cooldown: 0 })
  world.enemies.push(enemy)
  return { world, enemy, hero: world.heroes[0]! }
}
const play = (world: World, seconds: number, intent: Partial<Intent> = {}): GameEvent[] =>
  Array.from({ length: Math.round(seconds / STEP) }, () => {
    stepWorld(world, ROOM, [{ ...IDLE, ...intent }])
    return world.events
  }).flat()
const BLOW = { damage: 10, push: 0, weight: 1, strong: false, source: 'attack' as const }
const lossOf = (enemy: Enemy, strike: () => void): number => {
  const before = enemy.health
  strike()
  return before - enemy.health
}

describe('the shield bearer', () => {
  it('takes little from the front while it walks, all of it from behind', () => {
    const { world, enemy, hero } = meet('shield-bearer', 2)
    hero.attributes = { ...hero.attributes, dexterity: 1 }
    expect(lossOf(enemy, () => hurtEnemy(world, hero, enemy, BLOW))).toBeCloseTo(10 * ENEMIES['shield-bearer'].guard!.share)
    expect(world.events.at(-1)!.type).toBe('blocked')
    enemy.facing = 0
    expect(lossOf(enemy, () => hurtEnemy(world, hero, enemy, BLOW))).toBeCloseTo(10)
  })

  it('is opened by a strong blow', () => {
    const { world, enemy, hero } = meet('shield-bearer', 2)
    hurtEnemy(world, hero, enemy, { ...BLOW, strong: true })
    expect(enemy.state).toBe('stunned')
    world.events = []
    hurtEnemy(world, hero, enemy, BLOW)
    expect(world.events.map(({ type }) => type)).not.toContain('blocked')
  })
})

describe('the venomous rusher', () => {
  it('leaves a pool where it falls, announced before it hurts, then gone', () => {
    const { world, enemy, hero } = meet('venom-rusher', 0.9)
    hurtEnemy(world, hero, enemy, { ...BLOW, damage: 999 })
    expect(world.hazards).toHaveLength(1)
    // Someone else, so that the fight goes on.
    world.enemies.push(Object.assign(createEnemy(world, 'brute', { x: 11, y: 11 }, 0), { cooldown: 99 }))
    const { warning, leaves } = MOVES['venom-pool']
    play(world, warning - 0.1)
    expect(hero.health).toBe(100)
    play(world, 0.2)
    expect(hero.health).toBeLessThan(100)
    play(world, leaves)
    expect(world.hazards).toEqual([])
  })
})

describe('the bomber', () => {
  it('throws where its target stood, which leaves time to walk away', () => {
    const still = meet('bomber', 6, 'bomb')
    play(still.world, MOVES.bomb.warning + 0.1)
    expect(still.hero.health).toBeLessThan(100)
    expect(still.enemy.x).toBeCloseTo(6, 0)
    const gone = meet('bomber', 6, 'bomb')
    play(gone.world, MOVES.bomb.warning + 0.1, { move: { x: 0, y: 1 } })
    expect(gone.hero.health).toBe(100)
  })
})

describe('the gale shooter', () => {
  it('throws back whoever it hits, but never through a wall', () => {
    const { world, hero } = meet('gale-shooter', 6, 'gale-shot')
    play(world, 2.2)
    expect(hero.x).toBeLessThan(-0.8)
    hero.push = { x: -500, y: 0 }
    play(world, 0.5)
    expect(hero.x).toBeGreaterThan(-12)
  })
})

describe('the summoner', () => {
  it('calls others no more than twice, who give no hacksilver', () => {
    const { world, enemy } = meet('summoner', 7)
    let called = 0
    for (let i = 0; i < 40; i++) {
      play(world, 0.5)
      const others = world.enemies.filter(({ isSummoned }) => isSummoned)
      called += others.length
      world.enemies = [enemy]
      world.heroes[0]!.health = 100
    }
    expect(called).toBe(2 * MOVES.raise.summons.count)
  })
})

describe('the wraith', () => {
  it('comes back where its target stood, without crossing what is in between', () => {
    const { world, enemy } = meet('wraith', 6, 'blink')
    play(world, MOVES.blink.warning - 0.1)
    expect(enemy.x).toBeCloseTo(6)
    play(world, 0.2)
    expect(Math.hypot(enemy.x, enemy.y)).toBeLessThan(1)
  })
})

describe('the frost rusher', () => {
  it('slows whoever it slides into', () => {
    const { world, hero } = meet('frost-rusher', 4, 'slide')
    play(world, MOVES.slide.warning + 0.35)
    expect(hero.chilled).toBeGreaterThan(0)
    world.enemies[0]!.x = 11
    hero.push = { x: 0, y: 0 }
    const { y } = hero
    play(world, 0.2, { move: { x: 0, y: 1 } })
    expect(hero.y - y).toBeLessThan(HERO.speed * (CHILLED + 0.15) * 0.2)
  })
})

describe('the variants of the brute', () => {
  it('strike whoever comes close instead of only charging', () => {
    for (const [kind, move] of [
      ['iron-brute', 'hammer'],
      ['hall-brute', 'cleave'],
    ] as const) {
      const { world } = meet(kind, 1.8)
      const moves = play(world, 0.2).flatMap((event) => (event.type === 'warning' ? [event.move] : []))
      expect(moves).toEqual([move])
    }
  })
})

describe('what comes down on the ground', () => {
  it('only hurts whoever is still there', () => {
    const { world, hero } = meet('brute', 11)
    world.enemies[0]!.cooldown = 99
    layHazard(world, { x: 0, y: 0 }, { shape: { kind: 'circle', radius: 1 }, look: 'blow', fuse: 1, damage: 20, by: 'hel' })
    play(world, 0.9, { move: { x: 0, y: 1 } })
    const events = play(world, 0.3)
    expect(events.map(({ type }) => type)).toContain('burst')
    expect(hero.health).toBe(100)
  })

  it('is gone once the fight is won', () => {
    const { world, hero, enemy } = meet('rusher', 1)
    world.waves = 1
    layHazard(world, { x: 9, y: 9 }, { shape: { kind: 'circle', radius: 1 }, look: 'venom', lasts: 9, damage: 20, by: 'nidhogg' })
    hurtEnemy(world, hero, enemy, { ...BLOW, damage: 999 })
    play(world, 0.1)
    expect(world.hazards).toEqual([])
  })
})
