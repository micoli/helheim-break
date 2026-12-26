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
    expect(readRun(JSON.stringify({ ...run, heroes: [{ health: 50, upgrades: ['gone'], revivesUsed: 0 }] }), ROOMS)).toBeNull()
  })
})
