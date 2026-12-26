import { describe, expect, it } from 'vitest'
import { playRun } from './climber.ts'

describe('a run of the simulated player', () => {
  it('goes from room to room and through halts until it is won or lost', { timeout: 60_000 }, () => {
    const { run, won, halts } = playRun(14)
    expect(halts.map(({ floor }) => floor)).toEqual(Array.from({ length: run.floor - 1 }, (_, i) => i + 1))
    expect(halts.length).toBeGreaterThan(0)
    if (won) expect(run.floor).toBe(10)
  })
})
