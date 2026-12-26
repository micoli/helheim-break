import { describe, expect, it } from 'vitest'
import { compileRoom } from '../room/compile.ts'
import { ROOMS } from '../room/rooms.ts'
import { enterRoom, giveReward, goThrough, isLastRoom, LAST_FLOOR, offersOf, ROOMS_PER_FLOOR, type Run, startRun } from './run.ts'

const roomOf = (run: Run) => compileRoom(ROOMS.find(({ id }) => id === run.rooms.at(-1))!)
const kindOf = (id: string) => ROOMS.find((room) => room.id === id)!.kind

const nextOf = (run: Run, stock = ROOMS): Run => goThrough(run, enterRoom(run, roomOf(run)), offersOf(run)[0]!, stock)

const wholeRun = (seed: number, stock = ROOMS): Run[] => {
  const steps = [startRun(seed, stock)]
  while (!isLastRoom(steps.at(-1)!)) steps.push(nextOf(steps.at(-1)!, stock))
  return steps
}

describe('a run', () => {
  const steps = wholeRun(7)
  const floors = steps.filter(({ rooms }) => rooms.length === ROOMS_PER_FLOOR)

  it('goes through ten floors of five rooms', () => {
    expect(steps).toHaveLength(50)
    expect(steps.map(({ floor, rooms }) => [floor, rooms.length])).toEqual(
      Array.from({ length: 50 }, (_, i) => [Math.floor(i / 5) + 1, (i % 5) + 1]),
    )
  })

  it('ends in the boss room, met nowhere else', () => {
    expect(steps.map(({ rooms }) => kindOf(rooms.at(-1)!))).toEqual([...Array(49).fill('fight'), 'boss'])
    expect(steps.at(-1)!.reward).toBeNull()
    expect(offersOf(steps.at(-2)!)).toEqual(['boss', null])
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
    const run = startRun(5, ROOMS)
    const world = Object.assign(enterRoom(run, roomOf(run)), { time: 12, kills: 7 })
    world.heroes[0]!.health = 40
    const next = goThrough(run, world, 'heal', ROOMS)
    expect(next).toMatchObject({ heroes: [{ health: 40 }], time: 12, kills: 7 })
    expect(enterRoom(next, roomOf(next)).heroes[0]!.health).toBe(40)
  })

  it('heals once a room is won, never above the most', () => {
    const run = startRun(5, ROOMS)
    const world = enterRoom(run, roomOf(run))
    world.heroes[0]!.health = 30
    giveReward(run, world)
    expect(world.heroes[0]!.health).toBe(70)
    giveReward(run, world)
    expect(world.heroes[0]!.health).toBe(100)
  })

  it('gives the same fight to whoever enters the room again', () => {
    const run = startRun(11, ROOMS)
    const again: Run = JSON.parse(JSON.stringify(run))
    expect(enterRoom(again, roomOf(again))).toEqual(enterRoom(run, roomOf(run)))
  })

  it('is the same once saved and loaded', () => {
    const run = startRun(11, ROOMS)
    expect(JSON.parse(JSON.stringify(run))).toEqual(run)
  })
})
