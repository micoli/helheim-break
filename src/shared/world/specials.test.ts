import { describe, expect, it } from 'vitest'
import { compileRoom } from '../room/compile.ts'
import type { EnemyKind, RoomJson } from '../room/schema.ts'
import { CLASSES, type ClassName } from './classes.ts'
import { createEnemy } from './enemy.ts'
import { carrying, sheetOf } from './hero.fixture.ts'
import { createHero } from './hero.ts'
import { IDLE, type Intent } from './intent.ts'
import { ENEMIES, STEP } from './rules.ts'
import { SPECIALS } from './specials.ts'
import type { GameEvent, World } from './state.ts'
import { statsOf } from './stats.ts'
import { WEAPONS, type WeaponName } from './weapons.ts'
import { createWorld, stepWorld } from './world.ts'

const square = (x: number, y: number, half: number): [number, number][] => [
  [x - half, y - half],
  [x + half, y - half],
  [x + half, y + half],
  [x - half, y + half],
]
const JSON_ROOM: RoomJson = {
  version: 1,
  id: 'test',
  kind: 'fight',
  seed: null,
  edited: false,
  ground: 'dirt',
  floors: [square(0, 0, 12)],
  pits: [square(4, 0, 1)],
  blocks: [square(0, 5, 1)],
  props: [],
  chest: null,
  entry: [0, 0],
  doors: [
    { from: [-6, -12], to: [-4, -12] },
    { from: [4, -12], to: [6, -12] },
  ],
  spawns: [[-8, 8]],
}
const ROOM = compileRoom(JSON_ROOM)

const setUp = (name: ClassName, weapon: WeaponName = CLASSES[name].weapons[0]) => {
  // Without dexterity, no critical hit blurs the figures.
  const attributes = { ...CLASSES[name].attributes, dexterity: 0 }
  const hero = createHero(ROOM.entry, sheetOf({ class: name, health: 80, attributes, weapon }))
  const world = createWorld([hero], { floor: 1, waves: [{ rusher: 1 }], boss: 'garm', health: 1, damage: 1 }, { state: 2 })
  world.untilWave = Infinity
  return { world, hero }
}
const enemyAt = (world: World, x: number, y: number, kind: EnemyKind = 'brute') => {
  const enemy = Object.assign(createEnemy(world, kind, { x, y }, 0), {
    state: 'moving' as const,
    cooldown: 99,
    health: 1e6,
    maxHealth: 1e6,
  })
  world.enemies.push(enemy)
  return enemy
}
const play = (world: World, seconds: number, intent: Partial<Intent> = {}): GameEvent[] =>
  Array.from({ length: Math.round(seconds / STEP) }, (_, i) => {
    stepWorld(world, ROOM, [{ ...IDLE, ...intent, ...(i ? { special: false, dash: false } : {}) }])
    return world.events
  }).flat()
const hitsIn = (events: GameEvent[]) => events.filter((event) => event.type === 'enemy-hit')

describe('the flash of the scout', () => {
  it('crosses pits and hurts everything on its line, once', () => {
    const { world, hero } = setUp('scout')
    const [near, far, aside] = [enemyAt(world, 2, 0.5), enemyAt(world, 6.5, -0.5), enemyAt(world, 3, 4)]
    const hits = hitsIn(play(world, 0.3, { special: true, move: { x: 1, y: 0 } }))
    expect(hero.x).toBeCloseTo(SPECIALS.flash.length, 0)
    expect(hits.map(({ id }) => id).sort()).toEqual([near.id, far.id].sort())
    expect(hits.map(({ id }) => id)).not.toContain(aside.id)
  })

  it('stops at what stands in the way, on free ground', () => {
    const { world, hero } = setUp('scout')
    play(world, 0.3, { special: true, move: { x: 0, y: 1 } })
    expect(hero.y).toBeGreaterThan(3)
    expect(hero.y).toBeLessThanOrEqual(4 - hero.radius)
    const other = setUp('scout')
    other.hero.x = -4.5
    play(other.world, 0.3, { special: true, move: { x: 1, y: 0 } })
    // Eight metres further would be in the pit.
    expect(other.hero.x).toBeLessThanOrEqual(3 - other.hero.radius)
  })
})

describe('the fan of the hunter', () => {
  it('hits everyone ahead with one arrow at most, and nobody behind', () => {
    const { world } = setUp('hunter')
    const ahead = [enemyAt(world, 2, 0), enemyAt(world, 2, 1.2), enemyAt(world, 6, 0)]
    enemyAt(world, -3, 0)
    const hits = hitsIn(play(world, 1, { special: true, aim: 0 }))
    expect(hits.map(({ id }) => id).sort()).toEqual(ahead.map(({ id }) => id).sort())
  })
})

describe('the circle of the völva', () => {
  it('hurts and slows whoever stands in it, until it fades', () => {
    const { world } = setUp('volva')
    const [inside, outside] = [enemyAt(world, 1.5, 0), enemyAt(world, 9, 9)]
    const { lasts, every, pace } = SPECIALS.runes
    const hits = hitsIn(play(world, 1, { special: true }))
    expect(inside.pace).toBe(pace)
    expect(outside.pace).toBe(1)
    expect(hits.every(({ id }) => id === inside.id)).toBe(true)
    hits.push(...hitsIn(play(world, lasts)))
    expect(hits.filter(({ id }) => id === inside.id)).toHaveLength(lasts / every)
    expect(world.circles).toEqual([])
    expect(inside.pace).toBe(1)
  })

  it('makes enemies walk slower', () => {
    const walked = (isSlowed: boolean) => {
      const { world, hero } = setUp('volva')
      const rusher = enemyAt(world, -8, 0, 'rusher')
      if (isSlowed) world.circles.push({ id: 99, hero: 0, x: -8, y: 0, radius: 6, left: 9, untilNext: 9, damage: 0, struck: [] })
      play(world, 1)
      return rusher.x + 8 - hero.x
    }
    expect(walked(false)).toBeCloseTo(ENEMIES.rusher.speed, 0)
    expect(walked(true)).toBeCloseTo(walked(false) * SPECIALS.runes.pace, 1)
  })
})

describe('the harvest', () => {
  it('gives health back once for each enemy hit, whatever the special', () => {
    for (const name of ['berserker', 'scout', 'hunter', 'volva'] as const) {
      const { world, hero } = setUp(name)
      Object.assign(hero, { equipment: carrying('leech'), health: 20 })
      enemyAt(world, 2, 0)
      enemyAt(world, 2, 1.2)
      play(world, 2, { special: true, aim: 0 })
      expect(hero.health, name).toBeCloseTo(20 + 2 * statsOf(hero).leech * statsOf(hero).healing)
    }
  })
})

describe('the bow', () => {
  const shoot = (x: number, y: number, intent: Partial<Intent> = {}, seconds = 0.6) => {
    const { world, hero } = setUp('hunter')
    hero.attributes.dexterity = 8
    const enemy = enemyAt(world, x, y, 'rusher')
    const { criticalDamage } = statsOf(hero)
    const hits = hitsIn(play(world, seconds, { attack: true, ...intent }))
    return { enemy, hits: hits.map((hit) => ({ ...hit, damage: hit.damage / (hit.critical ? criticalDamage : 1) })) }
  }

  it('aims by itself, even behind a hero who steps back', () => {
    expect(shoot(-5, 0, { move: { x: 1, y: 0 } }).hits.length).toBeGreaterThan(0)
  })

  it('hurts less up close', () => {
    const [near, far] = [shoot(1.2, 0), shoot(-5, 0)]
    const { damage, arrow } = WEAPONS.bow.blows[0]!
    expect(far.hits[0]!.damage).toBeCloseTo(damage)
    expect(near.hits[0]!.damage).toBeCloseTo(damage * arrow!.near!.damage)
  })

  it('interrupts with its last arrow only, and never up close', () => {
    const interrupts = (x: number, blow: number) => {
      const { world, hero } = setUp('hunter')
      const enemy = enemyAt(world, x, 0, 'shooter')
      hero.combo = { next: blow, left: 1 }
      const events = play(world, 0.6, { attack: true })
      expect(hitsIn(events)).toHaveLength(1)
      return enemy.stun > 0
    }
    expect([interrupts(-4.5, 0), interrupts(-4.5, 2), interrupts(-1.2, 2)]).toEqual([false, true, false])
  })

  it('does not shoot through walls, nor at whoever hides behind one', () => {
    expect(shoot(0, 7.5, { aim: Math.PI / 2 }).hits).toHaveLength(0)
    const { world, hero } = setUp('hunter')
    hero.y = 1.5
    enemyAt(world, 0, 6.5)
    const seen = enemyAt(world, -5.8, 1.5)
    expect(hitsIn(play(world, 0.7, { attack: true })).map(({ id }) => id)).toEqual([seen.id])
  })

  it('pierces with its last arrow only', () => {
    const { world } = setUp('hunter')
    const [first, second] = [enemyAt(world, -4, 0, 'boss'), enemyAt(world, -6.5, 0, 'boss')]
    const hits = hitsIn(play(world, 2, { attack: true, aim: Math.PI }))
    expect(hits.filter(({ strong }) => !strong).every(({ id }) => id === first.id)).toBe(true)
    expect(new Set(hits.filter(({ strong }) => strong).map(({ id }) => id))).toEqual(new Set([first.id, second.id]))
  })
})

describe('the rune staff', () => {
  it('follows magic, and ends its chain with a rune that goes through everyone', () => {
    const { world, hero } = setUp('volva')
    const [near, far] = [enemyAt(world, -1.5, 0, 'boss'), enemyAt(world, -5, 0, 'boss')]
    const hits = hitsIn(play(world, 1.6, { attack: true, aim: Math.PI }))
    expect(hits[0]).toMatchObject({ id: near.id, damage: WEAPONS['rune-staff'].blows[0]!.damage })
    expect(hits.some(({ id, strong }) => id === far.id && strong)).toBe(true)
    expect(hero.attributes.magic).toBe(8)
  })
})
