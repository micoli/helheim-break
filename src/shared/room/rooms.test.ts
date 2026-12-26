import { describe, expect, it } from 'vitest'
import { areaOfRoom } from './compile.ts'
import { ROOM_AREA } from './generate.ts'
import { ROOMS } from './rooms.ts'

const BANDS = 10
const FIGHT_ROOMS = ROOMS.filter(({ kind }) => kind === 'fight').sort((a, b) => areaOfRoom(a) - areaOfRoom(b))

describe('the stock of rooms', () => {
  it('has at least a hundred fight rooms', () => {
    expect(FIGHT_ROOMS.length).toBeGreaterThanOrEqual(100)
    expect(new Set(ROOMS.map(({ id }) => id)).size).toBe(ROOMS.length)
  })

  it('spreads evenly over the range of areas', () => {
    const width = (ROOM_AREA.most - ROOM_AREA.least) / BANDS
    const bandOf = (area: number) => Math.max(0, Math.min(BANDS - 1, Math.floor((area - ROOM_AREA.least) / width)))
    const bands = FIGHT_ROOMS.map((room) => bandOf(areaOfRoom(room)))
    const even = FIGHT_ROOMS.length / BANDS
    for (let band = 0; band < BANDS; band++) {
      const count = bands.filter((each) => each === band).length
      expect(count, `band ${band + 1}`).toBeGreaterThanOrEqual(even * 0.6)
      expect(count, `band ${band + 1}`).toBeLessThanOrEqual(even * 1.4)
    }
  })

  it('has more of everything in larger rooms', () => {
    const third = Math.floor(FIGHT_ROOMS.length / 3)
    for (const list of ['pits', 'blocks', 'props', 'spawns'] as const) {
      const countIn = (rooms: typeof FIGHT_ROOMS) => rooms.reduce((total, room) => total + room[list].length, 0)
      expect(countIn(FIGHT_ROOMS.slice(-third)), list).toBeGreaterThan(countIn(FIGHT_ROOMS.slice(0, third)) * 1.25)
    }
  })
})
