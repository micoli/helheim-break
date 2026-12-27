import { describe, expect, it } from 'vitest'
import { compileRoom } from '../room/compile.ts'
import { ROOMS } from '../room/rooms.ts'
import { NO_POINTS } from './attributes.ts'
import { CLASS_NAMES, CLASSES } from './classes.ts'
import { healPriceOn, rewardOn, STARTING_HACKSILVER, WEAPON_PRICES } from './hacksilver.ts'
import { sheetOf } from './hero.fixture.ts'
import { ITEM_CHOICES } from './items.ts'
import {
  buyHeal,
  choicesOf,
  climb,
  enterRoom,
  giveReward,
  goThrough,
  healRefusalOf,
  heldIn,
  isChestReached,
  isLastRoom,
  LAST_FLOOR,
  offersOf,
  openChest,
  pickItem,
  placePoints,
  ROOMS_PER_FLOOR,
  type Run,
  startRun,
} from './run.ts'

const BERSERKER = CLASSES.berserker.attributes

const SWORD = { class: 'berserker', weapon: 'sword', worn: [] } as const
const LEFT = STARTING_HACKSILVER - WEAPON_PRICES.sword

const roomOf = (run: Run) => compileRoom(ROOMS.find(({ id }) => id === run.rooms.at(-1))!)
const kindOf = (id: string) => ROOMS.find((room) => room.id === id)!.kind

const goOn = (run: Run, stock = ROOMS): Run => goThrough(run, enterRoom(run, roomOf(run)), offersOf(run)[0]!, stock)

const nextOf = (run: Run, stock = ROOMS): Run => {
  const next = goOn(run, stock)
  return next.halt ? climb(placePoints(next, { ...NO_POINTS, strength: 2 }), stock) : next
}

const wholeRun = (seed: number, stock = ROOMS): Run[] => {
  const steps = [startRun(seed, stock, SWORD)]
  while (!isLastRoom(steps.at(-1)!)) steps.push(nextOf(steps.at(-1)!, stock))
  return steps
}

describe('a run', () => {
  const steps = wholeRun(7)
  const floors = steps.filter(({ rooms }) => rooms.length === ROOMS_PER_FLOOR)

  it('goes through a hundred floors of five rooms', () => {
    expect(steps).toHaveLength(500)
    expect(steps.map(({ floor, rooms }) => [floor, rooms.length])).toEqual(
      Array.from({ length: 500 }, (_, i) => [Math.floor(i / 5) + 1, (i % 5) + 1]),
    )
  })

  it('ends each stretch in the boss room, met nowhere else', () => {
    expect(steps.map(({ rooms }) => kindOf(rooms.at(-1)!))).toEqual(steps.map((_, i) => (i % 50 === 49 ? 'boss' : 'fight')))
    for (const [i, step] of steps.entries()) {
      if (i % 50 === 49) expect(step.reward).toBeNull()
      if (i % 50 === 48) expect(offersOf(step)).toEqual(['boss', null])
    }
  })

  it('goes on past the boss of a stretch, whose room has no door, but not past the last one', () => {
    const [tenth, last] = [steps[49]!, steps.at(-1)!]
    expect(roomOf(tenth).doors).toHaveLength(0)
    expect(offersOf(tenth)).toEqual(['hacksilver'])
    expect([isLastRoom(tenth), isLastRoom(last)]).toEqual([false, true])
    expect(goOn(tenth)).toMatchObject({ floor: 10, halt: { points: 2 } })
  })

  it('never meets a room twice on a floor, nor on the next one', () => {
    expect(floors).toHaveLength(LAST_FLOOR)
    for (const { rooms, before } of floors) expect(new Set([...rooms, ...before]).size).toBe(rooms.length + before.length)
  })

  it('meets rooms of the floor before again when the stock is small, but still not twice on a floor', () => {
    const fights = ROOMS.filter(({ kind }) => kind === 'fight').slice(0, 6)
    const small = [...fights, ...ROOMS.filter(({ kind }) => kind === 'boss')]
    for (const { rooms } of wholeRun(3, small)) expect(new Set(rooms).size).toBe(rooms.length)
  })

  it('keeps no more rooms than those of two floors', () => {
    for (const { rooms, before } of steps) expect(rooms.length + before.length).toBeLessThanOrEqual(2 * ROOMS_PER_FLOOR)
  })

  it('keeps health, time and kills from a room to the next', () => {
    const run = startRun(5, ROOMS, SWORD)
    const world = Object.assign(enterRoom(run, roomOf(run)), { time: 12, kills: 7 })
    world.heroes[0]!.health = 40
    const next = goThrough(run, world, 'heal', ROOMS)
    expect(next).toMatchObject({ heroes: [{ health: 40 }], time: 12, kills: 7 })
    expect(enterRoom(next, roomOf(next)).heroes[0]!.health).toBe(40)
  })

  it('starts with the attributes of its class, and only with a weapon it can use', () => {
    for (const name of CLASS_NAMES) {
      const { attributes, weapons } = CLASSES[name]
      for (const weapon of weapons) {
        const { heroes } = startRun(5, ROOMS, { class: name, weapon, worn: [] })
        expect(heroes).toEqual([sheetOf({ class: name, weapon, attributes, health: heroes[0]!.health })])
      }
    }
    expect(() => startRun(5, ROOMS, { class: 'berserker', weapon: 'bow', worn: [] })).toThrow()
  })

  it('starts with the weapon bought and what is left of the hacksilver', () => {
    for (const weapon of CLASSES.berserker.weapons) {
      expect(startRun(5, ROOMS, { class: 'berserker', weapon, worn: [] })).toMatchObject({
        heroes: [{ weapon }],
        hacksilver: STARTING_HACKSILVER - WEAPON_PRICES[weapon],
      })
    }
  })

  it('may start without anything left, but not with a purchase too dear', () => {
    expect(startRun(5, ROOMS, SWORD, { hacksilver: WEAPON_PRICES.sword }).hacksilver).toBe(0)
    expect(() => startRun(5, ROOMS, SWORD, { hacksilver: WEAPON_PRICES.sword - 1 })).toThrow()
  })

  it('keeps the weapon of its start', () => {
    const next = nextOf(startRun(5, ROOMS, { class: 'berserker', weapon: 'axe', worn: [] }))
    expect(next.heroes[0]).toMatchObject({ class: 'berserker', weapon: 'axe' })
    expect(enterRoom(next, roomOf(next)).heroes[0]!.weapon).toBe('axe')
  })

  it('heals once a room that offers it is won, never above the most', () => {
    const run: Run = { ...startRun(5, ROOMS, SWORD), reward: 'heal' }
    const world = enterRoom(run, roomOf(run))
    world.heroes[0]!.health = 30
    giveReward(run, world)
    expect(world.heroes[0]!.health).toBe(50)
    world.heroes[0]!.health = 90
    giveReward(run, world)
    expect(world.heroes[0]!.health).toBe(100)
    expect(world.hacksilver).toBe(0)
  })

  it('starts with some hacksilver, and pays that of a room only once it is left', () => {
    const run = startRun(5, ROOMS, SWORD)
    const world = enterRoom(run, roomOf(run))
    world.heroes[0]!.health = 30
    world.hacksilver = 7.5
    giveReward(run, world)
    expect(world.heroes[0]!.health).toBe(30)
    const held = LEFT + 7 + rewardOn(1)
    expect(heldIn(run, world)).toBe(held)
    expect(run.hacksilver).toBe(LEFT)
    expect(heldIn(run, enterRoom(run, roomOf(run)))).toBe(LEFT)
    expect(goThrough(run, world, 'heal', ROOMS).hacksilver).toBe(held)
  })

  it('always offers a heal, beside hacksilver or a floor item, on either side, the same once loaded', () => {
    const doored = steps.filter((_, i) => i % 50 < 48)
    const offers = doored.map(offersOf)
    for (const offer of offers) {
      expect(offer).toHaveLength(2)
      expect(offer).toContain('heal')
    }
    expect(new Set(offers.flat())).toEqual(new Set(['heal', 'hacksilver', 'item']))
    expect(new Set(offers.map((offer) => offer.indexOf('heal'))).size).toBe(2)
    expect(doored.map((run) => offersOf(JSON.parse(JSON.stringify(run))))).toEqual(offers)
  })

  it('offers no floor item right before a halt, neither at a door nor in a chest', () => {
    for (const run of steps.filter(({ rooms }) => rooms.length === ROOMS_PER_FLOOR - 1)) expect(offersOf(run)).not.toContain('item')
    for (const { rooms } of floors) expect(ROOMS.find(({ id }) => id === rooms.at(-1))!.chest).toBeNull()
  })

  it('gives one of three floor items, which last until the halt', () => {
    const run: Run = { ...startRun(5, ROOMS, SWORD), reward: 'item' }
    const world = enterRoom(run, roomOf(run))
    const choices = choicesOf(run)
    expect(new Set(choices).size).toBe(ITEM_CHOICES)
    expect(choicesOf(JSON.parse(JSON.stringify(run)))).toEqual(choices)
    expect(choicesOf({ ...run, reward: 'heal' })).toEqual([])
    pickItem(run, world, choices[1]!)
    expect(() => pickItem({ ...run, reward: 'heal' }, world, choices[1]!)).toThrow()
    let next = goThrough(run, world, 'heal', ROOMS)
    expect(next.heroes[0]!.items).toEqual([choices[1]])
    expect(enterRoom(next, roomOf(next)).heroes[0]!.items).toEqual([choices[1]])
    while (!next.halt) next = goOn(next)
    expect(next.heroes[0]).toMatchObject({ items: [], shield: 0 })
  })

  it('opens the chest of a room once the fight is won, for whoever comes near', () => {
    const chested = ROOMS.find(({ chest }) => chest)!
    const run: Run = { ...startRun(5, ROOMS, SWORD), rooms: [chested.id] }
    const room = roomOf(run)
    const world = enterRoom(run, room)
    Object.assign(world.heroes[0]!, { x: room.chest!.x, y: room.chest!.y + 1 })
    expect(isChestReached(world, room)).toBe(false)
    world.phase = 'cleared'
    expect(isChestReached(world, room)).toBe(true)
    const found = openChest(run, world)
    expect(world.heroes[0]!.items).toEqual([found])
    expect(isChestReached(world, room)).toBe(false)
  })

  it('gives the same fight to whoever enters the room again', () => {
    const run = startRun(11, ROOMS, SWORD)
    const again: Run = JSON.parse(JSON.stringify(run))
    expect(enterRoom(again, roomOf(again))).toEqual(enterRoom(run, roomOf(run)))
  })

  it('is the same once saved and loaded', () => {
    const run = startRun(11, ROOMS, SWORD)
    expect(JSON.parse(JSON.stringify(run))).toEqual(run)
  })
})

describe('a halt', () => {
  const reach = (health: number): Run => {
    let run = startRun(5, ROOMS, SWORD)
    while (run.rooms.length < ROOMS_PER_FLOOR) run = goOn(run)
    const world = enterRoom(run, roomOf(run))
    world.heroes[0]!.health = health
    return goThrough(run, world, 'heal', ROOMS)
  }

  it('comes after the fifth room, on the floor just done', () => {
    const run = reach(50)
    expect(run).toMatchObject({ floor: 1, halt: { points: 2 }, reward: 'heal' })
    expect(run.rooms).toHaveLength(ROOMS_PER_FLOOR)
  })

  it('gives back 30 % of the health, never above the most', () => {
    expect(reach(50).heroes[0]!.health).toBe(80)
    expect(reach(90).heroes[0]!.health).toBe(100)
  })

  it('does not heal again once saved and loaded', () => {
    const run = reach(50)
    const loaded: Run = JSON.parse(JSON.stringify(run))
    expect(loaded).toEqual(run)
    expect(climb(placePoints(loaded, { ...NO_POINTS, speed: 2 }), ROOMS).heroes[0]!.health).toBe(80)
  })

  it('takes points one by one or together, on any attribute', () => {
    const one = placePoints(reach(50), { ...NO_POINTS, magic: 1 })
    expect(one).toMatchObject({ halt: { points: 1 }, heroes: [{ attributes: { ...BERSERKER, magic: 5 } }] })
    const both = placePoints(reach(50), { ...NO_POINTS, magic: 2 })
    expect(both).toMatchObject({ halt: { points: 0 }, heroes: [{ attributes: { ...BERSERKER, magic: 6 } }] })
  })

  it('raises the health held as much as the most', () => {
    expect(placePoints(reach(50), { ...NO_POINTS, strength: 2 }).heroes[0]!.health).toBe(90)
  })

  it('refuses more points than there are, or to take some away', () => {
    expect(() => placePoints(reach(50), { ...NO_POINTS, speed: 3 })).toThrow()
    expect(() => placePoints(reach(50), { ...NO_POINTS, speed: 3, strength: -1 })).toThrow()
    expect(() => placePoints(startRun(5, ROOMS, SWORD), NO_POINTS)).toThrow()
  })

  it('sells a full heal, once', () => {
    const run = { ...reach(50), hacksilver: 200 }
    const healed = buyHeal(run)
    expect(healed).toMatchObject({ hacksilver: 200 - healPriceOn(1), heroes: [{ health: 100 }], halt: { points: 2 } })
    expect(healRefusalOf(healed)).toBe('healthy')
    expect(() => buyHeal(healed)).toThrow()
  })

  it('refuses a heal that is useless or too dear', () => {
    const price = healPriceOn(1)
    expect(healRefusalOf({ ...reach(50), hacksilver: price })).toBeNull()
    expect(healRefusalOf({ ...reach(50), hacksilver: price - 1 })).toBe('poor')
    expect(healRefusalOf({ ...reach(90), hacksilver: price })).toBe('healthy')
    expect(() => buyHeal({ ...reach(50), hacksilver: price - 1 })).toThrow()
    expect(() =>
      buyHeal({
        ...startRun(5, ROOMS, SWORD),
        hacksilver: price,
        heroes: [sheetOf({ health: 1 })],
      }),
    ).toThrow()
  })

  it('leads to the next floor once every point is placed', () => {
    const run = reach(50)
    expect(() => climb(run, ROOMS)).toThrow()
    const next = climb(placePoints(run, { ...NO_POINTS, dexterity: 2 }), ROOMS)
    expect(next).toMatchObject({ floor: 2, halt: null, before: run.rooms })
    expect(next.rooms).toHaveLength(1)
    expect(enterRoom(next, roomOf(next)).heroes[0]!.attributes.dexterity).toBe(6)
  })
})
