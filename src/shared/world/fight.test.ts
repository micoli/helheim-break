import { describe, expect, it } from 'vitest'
import { chanceOf } from '../random.ts'
import { BOSS, BOSS_FLOOR, FLOORS, fightOf, type Wave } from './fight.ts'

const ALL_FLOORS = Array.from({ length: FLOORS }, (_, i) => i + 1)
const SEEDS = Array.from({ length: 30 }, (_, i) => i)
const wavesOn = (floor: number) => SEEDS.map((seed) => fightOf(chanceOf(seed), floor, 'fight').waves)

const COSTS = { rusher: 1, shooter: 2, brute: 3, boss: 0 }
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)
const weightOf = (waves: Wave[]) =>
  sum(waves.map(({ rusher = 0, shooter = 0, brute = 0 }) => rusher * COSTS.rusher + shooter * COSTS.shooter + brute * COSTS.brute))
const averageOn = (floor: number) => sum(wavesOn(floor).map(weightOf)) / SEEDS.length

describe('the fight of a floor', () => {
  it('has stronger enemies on each floor', () => {
    for (const kind of ['fight', 'boss'] as const) {
      const fights = ALL_FLOORS.map((floor) => fightOf(chanceOf(1), floor, kind))
      fights.slice(1).forEach((fight, i) => {
        expect(fight.health).toBeGreaterThan(fights[i]!.health)
        expect(fight.damage).toBeGreaterThan(fights[i]!.damage)
      })
    }
  })

  it('has waves that grow until floor 30, and no further', () => {
    const averages = [1, 5, 10, 20, 30].map(averageOn)
    expect(averages).toEqual([...averages].sort((a, b) => a - b))
    expect(new Set(averages).size).toBe(averages.length)
    expect(averageOn(FLOORS)).toBe(averageOn(30))
  })

  it('mixes more kinds of enemies when deeper', () => {
    const has = (floor: number, kind: 'shooter' | 'brute') => wavesOn(floor).some((waves) => waves.some((wave) => wave[kind]))
    expect([has(1, 'shooter'), has(1, 'brute')]).toEqual([true, false])
    expect([has(4, 'shooter'), has(4, 'brute')]).toEqual([true, true])
  })

  it('never has an empty wave, nor a boss out of the boss room', () => {
    for (const floor of ALL_FLOORS) {
      for (const wave of wavesOn(floor).flat()) {
        expect(sum(Object.values(wave))).toBeGreaterThan(0)
        expect(wave.boss).toBeUndefined()
      }
    }
  })

  it('is the boss alone in the boss room, with figures of its own on its first floor', () => {
    expect(fightOf(chanceOf(1), BOSS_FLOOR, 'boss')).toEqual({
      floor: BOSS_FLOOR,
      waves: [{ boss: 1 }],
      boss: 'garm',
      health: BOSS.health,
      damage: BOSS.damage,
    })
  })

  it('depends on nothing but the floor and chance', () => {
    expect(fightOf(chanceOf(5), 12, 'fight')).toEqual(fightOf(chanceOf(5), 12, 'fight'))
    expect(fightOf(chanceOf(5), 12, 'fight')).not.toEqual(fightOf(chanceOf(6), 12, 'fight'))
  })
})
