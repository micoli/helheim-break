import { describe, expect, it } from 'vitest'
import { compileRoom, type Room } from '../room/compile.ts'
import type { EnemyKind, RoomJson } from '../room/schema.ts'
import type { Attributes } from './attributes.ts'
import { CLASSES } from './classes.ts'
import type { EffectId } from './effects.ts'
import { createEnemy } from './enemy.ts'
import { type Fight, fightOf } from './fight.ts'
import { carrying, sheetOf } from './hero.fixture.ts'
import { createHero } from './hero.ts'
import { IDLE, type Intent } from './intent.ts'
import { DASH, ENEMIES, HERO, MOVES, STEP } from './rules.ts'
import { SPECIALS } from './specials.ts'
import type { GameEvent, World } from './state.ts'
import { WEAPONS, type WeaponName } from './weapons.ts'
import { createWorld, doorReached, stepWorld } from './world.ts'

const BERSERKER = CLASSES.berserker.attributes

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
  chest: null,
  entry: [0, 0],
  doors: [
    { from: [-6, -10], to: [-4, -10] },
    { from: [4, -10], to: [6, -10] },
  ],
  spawns: [[-8, 8]],
}
const ROOM = compileRoom(JSON_ROOM)
const FIGHT: Fight = { floor: 1, waves: [{ rusher: 1 }, { rusher: 1 }], boss: 'garm', health: 1, damage: 1 }

const setUp = (effects: EffectId[] = [], fight = FIGHT, attributes = BERSERKER, weapon: WeaponName = 'sword') => {
  const world = createWorld([createHero(ROOM.entry, sheetOf({ attributes, weapon, equipment: carrying(...effects) }))], fight, { state: 2 })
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
    play(world, SPECIALS.whirl.recharge)
    expect(play(world, 0.5, { special: true }).filter(({ type }) => type === 'special')).toHaveLength(1)
  })

  it('has as many dashes as their effects give', () => {
    const dashesOf = (effects: EffectId[]) => {
      const world = setUp(effects)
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

describe('the attributes', () => {
  const hitsOf = (attributes: Partial<Attributes>, seconds: number, intent: Partial<Intent>, kind: EnemyKind = 'boss') => {
    const world = setUp([], FIGHT, { ...BERSERKER, ...attributes })
    const enemy = Object.assign(enemyAt(world, kind, 1.6, 0), { health: 1e6, maxHealth: 1e6 })
    const hits = play(world, seconds, intent).filter((event) => event.type === 'enemy-hit')
    return { hits, enemy, hero: world.heroes[0]! }
  }
  const plainBlow = (attributes: Partial<Attributes>, intent: Partial<Intent>) =>
    hitsOf(attributes, 4, intent).hits.find(({ critical, strong }) => !critical && strong === !!intent.special)!.damage

  it('make blows, dashes and the special stronger', () => {
    expect(plainBlow({ strength: 33 }, { attack: true })).toBeCloseTo(2 * plainBlow({}, { attack: true }))
    expect(plainBlow({ magic: 14 }, { special: true })).toBeCloseTo(SPECIALS.whirl.damage * 1.75)
    const dash = { dash: true, move: { x: 1, y: 0 } }
    expect(plainBlow({ speed: 24 }, dash)).toBeGreaterThan(5 * plainBlow({}, dash))
  })

  it('make the hero and their attack faster', () => {
    const walked = (speed: number) => {
      const world = setUp([], FIGHT, { ...BERSERKER, speed })
      play(world, 0.5, { move: { x: -1, y: 0 } })
      return -world.heroes[0]!.x
    }
    expect(walked(34)).toBeCloseTo(walked(4) * 1.2)
    expect(hitsOf({ speed: 40 }, 6, { attack: true }).hits.length).toBeGreaterThan(hitsOf({}, 6, { attack: true }).hits.length)
  })

  it('bring critical hits, more often and stronger with dexterity', () => {
    const criticalsOf = (dexterity: number) => {
      const { hits } = hitsOf({ dexterity }, 60, { attack: true })
      return hits.filter(({ critical }) => critical)
    }
    const [few, many] = [criticalsOf(4), criticalsOf(29)]
    expect(few.length).toBeGreaterThan(0)
    expect(many.length).toBeGreaterThan(3 * few.length)
    expect(few.find(({ strong }) => !strong)!.damage).toBeCloseTo(WEAPONS.sword.blows[0]!.damage * 2)
    expect(many.find(({ strong }) => !strong)!.damage).toBeGreaterThan(WEAPONS.sword.blows[0]!.damage * 2.5)
  })

  it('do not let a dash interrupt whoever it grazes', () => {
    const { hits, enemy } = hitsOf({}, DASH.seconds, { dash: true, move: { x: 1, y: 0 } }, 'rusher')
    expect(hits).toHaveLength(1)
    expect(enemy.state).not.toBe('stunned')
  })
})

describe('the weapons', () => {
  const strike = (weapon: WeaponName, seconds: number, at: { kind: EnemyKind; x: number; y?: number }, strength = BERSERKER.strength) => {
    const world = setUp([], FIGHT, { ...BERSERKER, strength, dexterity: 0 }, weapon)
    const enemy = Object.assign(enemyAt(world, at.kind, at.x, at.y ?? 0), { health: 1e6, maxHealth: 1e6 })
    const events = play(world, seconds, { attack: true, aim: 0 })
    return { world, enemy, events, hits: events.filter((event) => event.type === 'enemy-hit') }
  }

  it('follow strength for their damage, whichever is held', () => {
    for (const weapon of ['sword', 'axe'] as const) {
      const { blows } = WEAPONS[weapon]
      const damageWith = (strength: number) =>
        strike(weapon, 1.2, { kind: 'boss', x: 1.5 }, strength)
          .hits.filter(({ critical }) => !critical)
          .map(({ damage }) => damage)[0]!
      expect(damageWith(BERSERKER.strength), weapon).toBeCloseTo(blows[0]!.damage)
      expect(damageWith(BERSERKER.strength + 25), weapon).toBeCloseTo(blows[0]!.damage * 2)
    }
  })

  it('have a chain of their own: three quick blows, or two slow ones', () => {
    const chainOf = (weapon: WeaponName) =>
      strike(weapon, 3, { kind: 'boss', x: 1.5 }).events.flatMap((event) => (event.type === 'swing' ? [event.blow] : []))
    expect(chainOf('sword').slice(0, 4)).toEqual([0, 1, 2, 0])
    expect(chainOf('axe').slice(0, 3)).toEqual([0, 1, 0])
    expect(chainOf('sword').length).toBeGreaterThan(1.5 * chainOf('axe').length)
  })

  it('reach further and wider with the axe', () => {
    const isHit = (weapon: WeaponName, x: number, y: number) => strike(weapon, 0.3, { kind: 'rusher', x, y }).hits.length > 0
    expect([isHit('sword', 3.4, 0), isHit('axe', 3.4, 0)]).toEqual([false, true])
    expect([isHit('sword', 0.8, 1.8), isHit('axe', 0.8, 1.8)]).toEqual([false, true])
  })

  it('interrupt a brute with the second blow of the axe only, and never a boss', () => {
    const stuns = (weapon: WeaponName, kind: EnemyKind) => {
      const { hits, enemy } = strike(weapon, 1.15, { kind, x: 1.6 })
      expect(hits.at(-1)!.strong).toBe(true)
      return enemy.state === 'stunned'
    }
    expect([stuns('sword', 'brute'), stuns('axe', 'brute'), stuns('axe', 'boss')]).toEqual([false, true, false])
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
      const hero = Object.assign(world.heroes[0]!, { health: 1e6 })
      expect(rusher.health).toBeCloseTo(ENEMIES.rusher.health * fight.health)
      const steps: GameEvent[][] = Array.from({ length: 60 }, () => play(world, STEP))
      const stepOf = (type: GameEvent['type']) => steps.findIndex((events) => events.some((event) => event.type === type))
      expect(1e6 - hero.health).toBeCloseTo(MOVES.slash.damage * fight.damage)
      return stepOf('struck') - stepOf('warning')
    }
    expect(blowOn(1)).toBeGreaterThanOrEqual(MOVES.slash.warning / STEP)
    expect(blowOn(100)).toBe(blowOn(1))
  })

  it('are known as the one who dealt the last blow', () => {
    const slainBy = (kind: EnemyKind, x: number) => {
      const world = setUp()
      const hero = world.heroes[0]!
      const enemy = enemyAt(world, kind, x, 0)
      enemy.cooldown = 0
      play(world, STEP)
      expect(hero.slainBy).toBeNull()
      hero.health = 1
      play(world, 6)
      expect(world.phase).toBe('lost')
      return hero.slainBy
    }
    expect(slainBy('rusher', 1.2)).toBe('rusher')
    expect(slainBy('shooter', -6)).toBe('shooter')
    expect(slainBy('brute', -4)).toBe('brute')
    expect(slainBy('boss', 1.8)).toBe('garm')
  })

  it('make the boss rage at half health', () => {
    const world = setUp()
    const boss = enemyAt(world, 'boss', 1.6, 0)
    boss.health = boss.maxHealth / 2 + 5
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
