import { describe, expect, it } from 'vitest'
import { ROOMS } from '../shared/room/rooms.ts'
import { NO_EQUIPMENT } from '../shared/world/equipment.ts'
import { startRun } from '../shared/world/run.ts'
import type { Climb } from './climber.ts'
import { figuresOfRuns, problemsOfFights, problemsOfKits, problemsOfRuns } from './goals.ts'
import type { KitTrial, Trial } from './trial.ts'
import { LOADOUTS, type Loadout, purchaseOf, unlocksFor } from './typical.ts'

const fight = (trial: Partial<Trial>): Trial => ({
  room: 'a',
  floor: 1,
  class: 'berserker',
  weapon: 'sword',
  won: true,
  seconds: 40,
  health: 90,
  lost: 0.1,
  ...trial,
})
const SWORD: Loadout = { class: 'berserker', weapon: 'sword' }
const all = (trial: Partial<Trial>): Trial[] => LOADOUTS.map((loadout) => fight({ ...trial, ...loadout }))

const climb = (loadout: Loadout, won: boolean, floor: number, halts: Climb['halts'] = []): Climb => ({
  ...loadout,
  won,
  silverDoors: 1,
  halts,
  run: { ...startRun(1, ROOMS, purchaseOf(loadout), { unlocks: unlocksFor(loadout) }), floor, hacksilver: 700 },
})
const halt = (held: number, bought: boolean, spent = 0, deals = 2): Climb['halts'][number] => ({
  floor: 1,
  held,
  spent,
  price: 100,
  bought,
  deals,
  worn: NO_EQUIPMENT,
})

describe('the goals of fights', () => {
  it('accept those that last as long as they should', () => {
    expect(problemsOfFights([...all({}), ...all({ floor: 2, seconds: 45 })])).toEqual([])
  })

  it('refuse short or long floors, a sudden step, and heroes too far apart', () => {
    expect(problemsOfFights(all({ seconds: 25 }))).toHaveLength(LOADOUTS.length)
    expect(problemsOfFights(all({ seconds: 95 }))).toHaveLength(LOADOUTS.length)
    expect(problemsOfFights([...all({}), ...all({ floor: 2, seconds: 60 })])).toHaveLength(LOADOUTS.length)
    expect(problemsOfFights([fight({}), fight({ class: 'scout', weapon: 'daggers', seconds: 55 })])).toHaveLength(1)
  })

  it('refuse a room that is never won with a weapon, but not one lost at first', () => {
    const others = all({ room: 'b' })
    expect(problemsOfFights([...others, fight({ won: false }), fight({})])).toEqual([])
    expect(problemsOfFights([...others, fight({ won: false }), fight({ won: false })])).toEqual([
      'a on floor 1, berserker with sword: never won',
    ])
  })
})

describe('the goals of effects and combinations', () => {
  const tried = (kit: KitTrial['kit'], lost: number, won = true): KitTrial => ({ ...fight({ lost, won }), kit })
  const usual = tried(null, 0.2)

  it('accept those that help without being enough', () => {
    expect(problemsOfKits([usual, tried(['sharp'], 0.3), tried(['sharp', 'wide'], 0.15)])).toEqual([])
  })

  it('refuse one that is enough by itself, or without which fights are lost', () => {
    expect(problemsOfKits([usual, tried(['sharp'], 0)]).join()).toContain('by itself')
    expect(problemsOfKits([usual, tried(['sharp'], 0.9, false)]).join()).toContain('are won')
  })
})

describe('the goals of whole runs', () => {
  const halts = [halt(150, false), halt(180, false)]
  const even = LOADOUTS.flatMap((loadout) => [climb(loadout, true, 10, halts), climb(loadout, false, 8, halts)])

  it('accept half of them won, and the others lost late', () => {
    expect(problemsOfRuns(even)).toEqual([])
  })

  it('refuse runs lost early', () => {
    expect(problemsOfRuns([...even, climb(SWORD, false, 1, halts)]).join()).toContain('first two floors')
  })

  it('refuse a class that wins much more often than another', () => {
    const strong = LOADOUTS.map((loadout) => climb(loadout, loadout.class === 'hunter', 10, halts))
    expect(problemsOfRuns([...even, ...strong]).join()).toContain('by one class')
  })

  it('count the halts that could pay for a heal, had one been bought each time', () => {
    expect(figuresOfRuns([climb(SWORD, true, 10, [halt(150, false), halt(180, false), halt(210, false)])]).heals).toBeCloseTo(2 / 3)
    expect(figuresOfRuns([climb(SWORD, true, 10, [halt(150, true), halt(110, true), halt(60, false)])]).heals).toBeCloseTo(2 / 3)
    // Neither does what went into equipment count.
    expect(figuresOfRuns([climb(SWORD, true, 10, [halt(150, false), halt(20, false, 200)])]).heals).toBe(1)
  })

  it('refuse hacksilver that buys nothing, or everything', () => {
    const dealing = (deals: number) =>
      LOADOUTS.flatMap((loadout) => [
        climb(loadout, true, 10, [halt(150, false, 0, deals), halt(180, false, 0, deals)]),
        climb(loadout, false, 8),
      ])
    for (const deals of [0, 6]) expect(problemsOfRuns(dealing(deals)).join()).toContain('bought or upgraded')
  })
})
