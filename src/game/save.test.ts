import { describe, expect, it } from 'vitest'
import { ROOMS } from '../shared/room/rooms.ts'
import { startRun } from '../shared/world/run.ts'
import { readRun } from './save.ts'

describe('a saved run', () => {
  const run = startRun(4, ROOMS)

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
