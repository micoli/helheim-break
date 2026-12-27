import { describe, expect, it } from 'vitest'
import { compileRoom } from '../shared/room/compile.ts'
import { ROOMS } from '../shared/room/rooms.ts'
import { NO_POINTS } from '../shared/world/attributes.ts'
import { climb, enterRoom, goThrough, offersOf, placePoints, ROOMS_PER_FLOOR, startRun } from '../shared/world/run.ts'
import { offersAt } from '../shared/world/shop.ts'
import type { HeroSheet } from '../shared/world/state.ts'
import { readRun } from './save.ts'

describe('a saved run', () => {
  const run = startRun(4, ROOMS, { class: 'berserker', weapon: 'sword', worn: ['boots'] })

  it('is read back as it was', () => {
    expect(readRun(JSON.stringify(run), ROOMS)).toEqual(run)
  })

  it('is dropped when it cannot be played any more', () => {
    expect(readRun(null, ROOMS)).toBeNull()
    expect(readRun('{', ROOMS)).toBeNull()
    expect(readRun(JSON.stringify({ ...run, rooms: ['gone'] }), ROOMS)).toBeNull()
    expect(readRun(JSON.stringify({ ...run, floor: undefined }), ROOMS)).toBeNull()
    expect(readRun(JSON.stringify({ ...run, floor: 101 }), ROOMS)).toBeNull()
  })

  it('adds up the time and kills of every room, across halts, however often it is resumed', () => {
    let later = run
    for (let i = 0; i < ROOMS_PER_FLOOR + 1; i++) {
      const world = enterRoom(later, compileRoom(ROOMS.find(({ id }) => id === later.rooms.at(-1))!))
      const left = goThrough(later, Object.assign(world, { time: 10, kills: 3 }), offersOf(later)[0]!, ROOMS)
      later = readRun(JSON.stringify(left), ROOMS)!
      if (later.halt) later = climb(placePoints(later, { ...NO_POINTS, magic: 2 }), ROOMS)
    }
    expect(later).toMatchObject({ floor: 2, time: 60, kills: 18 })
  })

  it('is kept when only a room already left is gone', () => {
    const later = { ...run, rooms: ['gone', ...run.rooms] }
    expect(readRun(JSON.stringify(later), ROOMS)).toEqual(later)
  })

  it('brings back to its halt, even when the room before is gone', () => {
    const halted = {
      ...run,
      rooms: [...run.rooms.slice(1), 'gone'],
      halt: { points: 2, offers: offersAt(run, 0, run.heroes[0]!), redraws: 0 },
    }
    expect(readRun(JSON.stringify(halted), ROOMS)).toEqual(halted)
  })

  it('keeps equipment, floor items and what is left of the shield', () => {
    const boots = { level: 3, effects: ['double', 'fleet'] as const }
    const hero = { ...run.heroes[0]!, equipment: { ...run.heroes[0]!.equipment, boots }, items: ['oak-shield', 'raven-eye'], shield: 2 }
    const later = { ...run, reward: 'item', heroes: [hero] }
    expect(readRun(JSON.stringify(later), ROOMS)).toEqual(later)
  })

  it('is dropped when it dates from before equipment', () => {
    const [{ equipment: _, ...hero }] = run.heroes as [HeroSheet]
    expect(readRun(JSON.stringify({ ...run, version: 5, heroes: [hero] }), ROOMS)).toBeNull()
  })

  it('is dropped when it dates from before the weapons, or holds an unknown one', () => {
    const [{ weapon: _, ...hero }] = run.heroes as [HeroSheet]
    expect(readRun(JSON.stringify({ ...run, version: 3, heroes: [hero] }), ROOMS)).toBeNull()
    expect(readRun(JSON.stringify({ ...run, heroes: [{ ...hero, weapon: 'spoon' }] }), ROOMS)).toBeNull()
  })

  it('is dropped when it dates from before the classes', () => {
    const [{ class: _, ...hero }] = run.heroes as [HeroSheet]
    expect(readRun(JSON.stringify({ ...run, version: 4, heroes: [hero] }), ROOMS)).toBeNull()
  })

  it('is dropped when it dates from before the attributes', () => {
    const { halt: _, ...rest } = run
    expect(readRun(JSON.stringify({ ...rest, version: 2, heroes: [{ health: 80 }] }), ROOMS)).toBeNull()
  })

  it('is dropped when it dates from before hacksilver', () => {
    const { hacksilver: _, ...rest } = run
    expect(readRun(JSON.stringify({ ...rest, version: 3, reward: 'heal' }), ROOMS)).toBeNull()
  })

  it('is dropped when it comes from the run of six rooms', () => {
    const old = {
      version: 1,
      chance: { state: 12 },
      depth: 1,
      floor: 2,
      rooms: ROOMS.slice(0, 2).map(({ id }) => id),
      reward: 'attack',
      heroes: [{ health: 80, upgrades: ['sharp'], revivesUsed: 0 }],
      time: 60,
      kills: 12,
    }
    expect(readRun(JSON.stringify(old), ROOMS)).toBeNull()
  })
})
