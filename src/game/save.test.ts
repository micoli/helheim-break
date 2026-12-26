import { describe, expect, it } from 'vitest'
import { ROOMS } from '../shared/room/rooms.ts'
import { startRun } from '../shared/world/run.ts'
import type { HeroSheet } from '../shared/world/state.ts'
import { readRun } from './save.ts'

describe('a saved run', () => {
  const run = startRun(4, ROOMS, { weapon: 'sword' })

  it('is read back as it was', () => {
    expect(readRun(JSON.stringify(run), ROOMS)).toEqual(run)
  })

  it('is dropped when it cannot be played any more', () => {
    expect(readRun(null, ROOMS)).toBeNull()
    expect(readRun('{', ROOMS)).toBeNull()
    expect(readRun(JSON.stringify({ ...run, rooms: ['gone'] }), ROOMS)).toBeNull()
    expect(readRun(JSON.stringify({ ...run, floor: undefined }), ROOMS)).toBeNull()
    expect(readRun(JSON.stringify({ ...run, floor: 11 }), ROOMS)).toBeNull()
  })

  it('is kept when only a room already left is gone', () => {
    const later = { ...run, rooms: ['gone', ...run.rooms] }
    expect(readRun(JSON.stringify(later), ROOMS)).toEqual(later)
  })

  it('brings back to its halt, even when the room before is gone', () => {
    const halted = { ...run, rooms: [...run.rooms.slice(1), 'gone'], halt: { points: 2 } }
    expect(readRun(JSON.stringify(halted), ROOMS)).toEqual(halted)
  })

  it('is dropped when it dates from before the weapons, or holds an unknown one', () => {
    const [{ weapon: _, ...hero }] = run.heroes as [HeroSheet]
    expect(readRun(JSON.stringify({ ...run, version: 3, heroes: [hero] }), ROOMS)).toBeNull()
    expect(readRun(JSON.stringify({ ...run, heroes: [{ ...hero, weapon: 'spoon' }] }), ROOMS)).toBeNull()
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
