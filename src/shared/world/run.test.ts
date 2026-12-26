import { describe, expect, it } from 'vitest'
import { compileRoom } from '../room/compile.ts'
import { ROOMS } from '../room/rooms.ts'
import { enterRoom, FLOORS_OF_RUN, goThrough, isLastRoom, type Run, spoilsOf, startRun, takeUpgrade } from './run.ts'
import { UPGRADES } from './upgrades.ts'

const roomOf = (run: Run) => compileRoom(ROOMS.find(({ id }) => id === run.rooms.at(-1))!)

describe('a run', () => {
  it('goes through different rooms on rising floors up to the boss', () => {
    let run = startRun(7, ROOMS)
    const floors = [run.floor]
    while (!isLastRoom(run)) {
      const world = enterRoom(run, roomOf(run))
      const { offers } = spoilsOf(run, world)
      run = goThrough(run, world, offers[0]!, ROOMS)
      floors.push(run.floor)
    }
    expect(new Set(run.rooms).size).toBe(FLOORS_OF_RUN.length)
    expect(floors).toEqual(FLOORS_OF_RUN)
    expect(run.rooms.map((id) => ROOMS.find((room) => room.id === id)!.kind)).toEqual([...Array(5).fill('fight'), 'boss'])
    expect(run.reward).toBeNull()
  })

  it('offers three upgrades, those of the announced kind first', () => {
    const run = { ...startRun(3, ROOMS), reward: 'dash' as const }
    const { choices } = spoilsOf(run, enterRoom(run, roomOf(run)))
    expect(choices).toHaveLength(3)
    for (const id of choices!) expect(UPGRADES[id].kind).toBe('dash')
  })

  it('keeps health and upgrades from a room to the next', () => {
    const run = startRun(5, ROOMS)
    const world = enterRoom(run, roomOf(run))
    world.heroes[0]!.health = 40
    takeUpgrade(world, 0, 'vigour')
    const next = goThrough(run, world, 'attack', ROOMS)
    expect(next.heroes[0]).toEqual({ health: 65, upgrades: ['vigour'], revivesUsed: 0 })
    expect(enterRoom(next, roomOf(next)).heroes[0]!.health).toBe(65)
  })

  it('heals at once when the reward is a heal, never above the most', () => {
    const run = { ...startRun(5, ROOMS), reward: 'heal' as const }
    const world = enterRoom(run, roomOf(run))
    world.heroes[0]!.health = 30
    expect(spoilsOf(run, world).choices).toBeNull()
    expect(world.heroes[0]!.health).toBe(70)
    spoilsOf(run, world)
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
