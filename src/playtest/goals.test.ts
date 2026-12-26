import { describe, expect, it } from 'vitest'
import { ROOMS } from '../shared/room/rooms.ts'
import { startRun } from '../shared/world/run.ts'
import { WEAPON_NAMES } from '../shared/world/weapons.ts'
import type { Climb } from './climber.ts'
import { figuresOfRuns, problemsOfFights, problemsOfRuns } from './goals.ts'
import type { Trial } from './trial.ts'

const fight = (trial: Partial<Trial>): Trial => ({
  room: 'a',
  floor: 1,
  weapon: 'sword',
  won: true,
  seconds: 40,
  health: 90,
  lost: 0.1,
  ...trial,
})
const both = (trial: Partial<Trial>): Trial[] => WEAPON_NAMES.map((weapon) => fight({ ...trial, weapon }))

const climb = (weapon: Climb['weapon'], won: boolean, floor: number, halts: Climb['halts'] = []): Climb => ({
  weapon,
  won,
  silverDoors: 1,
  halts,
  run: { ...startRun(1, ROOMS, { weapon }), floor, hacksilver: 700 },
})
const halt = (held: number, bought: boolean) => ({ floor: 1, held, price: 100, canAfford: held >= 100, bought })

describe('the goals of fights', () => {
  it('accept those that last as long as they should', () => {
    expect(problemsOfFights([...both({}), ...both({ floor: 2, seconds: 45 })])).toEqual([])
  })

  it('refuse short or long floors, a sudden step, and weapons too far apart', () => {
    expect(problemsOfFights(both({ seconds: 25 }))).toHaveLength(2)
    expect(problemsOfFights(both({ seconds: 95 }))).toHaveLength(2)
    expect(problemsOfFights([...both({}), ...both({ floor: 2, seconds: 60 })])).toHaveLength(2)
    expect(problemsOfFights([fight({}), fight({ weapon: 'axe', seconds: 55 })])).toHaveLength(1)
  })

  it('refuse a room that is never won with a weapon, but not one lost at first', () => {
    const others = both({ room: 'b' })
    expect(problemsOfFights([...others, fight({ won: false }), fight({})])).toEqual([])
    expect(problemsOfFights([...others, fight({ won: false }), fight({ won: false })])).toEqual(['a on floor 1, sword: never won'])
  })
})

describe('the goals of whole runs', () => {
  const halts = [halt(150, false), halt(180, false)]
  const even = WEAPON_NAMES.flatMap((weapon) => [climb(weapon, true, 10, halts), climb(weapon, false, 8, halts)])

  it('accept half of them won, and the others lost late', () => {
    expect(problemsOfRuns(even)).toEqual([])
  })

  it('refuse runs lost early', () => {
    expect(problemsOfRuns([...even, climb('sword', false, 1, halts)]).join()).toContain('first two floors')
  })

  it('count the halts that could pay for a heal, had one been bought each time', () => {
    expect(figuresOfRuns([climb('sword', true, 10, [halt(150, false), halt(180, false), halt(210, false)])]).heals).toBeCloseTo(2 / 3)
    expect(figuresOfRuns([climb('sword', true, 10, [halt(150, true), halt(110, true), halt(60, false)])]).heals).toBeCloseTo(2 / 3)
  })
})
