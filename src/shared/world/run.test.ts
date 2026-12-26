import { describe, expect, it } from 'vitest'
import { compileRoom } from '../room/compile.ts'
import { ROOMS } from '../room/rooms.ts'
import { enterRoom, goThrough, isLastRoom, type Run, spoilsOf, startRun, TIERS_OF_RUN, takeUpgrade } from './run.ts'
import { UPGRADES } from './upgrades.ts'

const roomOf = (run: Run) => compileRoom(ROOMS.find(({ id }) => id === run.rooms.at(-1))!)

describe('a run', () => {
  it('goes through different rooms of rising tiers up to the boss', () => {
    let run = startRun(7, ROOMS)
    while (!isLastRoom(run)) {
      const world = enterRoom(run, roomOf(run))
      const { offers } = spoilsOf(run, world)
      run = goThrough(run, world, offers[0]!, ROOMS)
    }
    expect(new Set(run.rooms).size).toBe(TIERS_OF_RUN.length)
    expect(run.rooms.map((id) => ROOMS.find((room) => room.id === id)!.tier)).toEqual(TIERS_OF_RUN)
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

  it('is the same once saved and loaded', () => {
    const run = startRun(11, ROOMS)
    expect(JSON.parse(JSON.stringify(run))).toEqual(run)
  })
})
