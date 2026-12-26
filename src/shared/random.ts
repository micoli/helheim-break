// Plain data, so that a saved run goes on with the same draws.
export interface Chance {
  state: number
}

export const chanceOf = (seed: number): Chance => ({ state: seed >>> 0 })

// From 0 included to 1 excluded (mulberry32).
export const draw = (chance: Chance): number => {
  chance.state = (chance.state + 0x6d2b79f5) >>> 0
  let t = chance.state
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

export const between = (chance: Chance, from: number, to: number): number => from + draw(chance) * (to - from)

export const whole = (chance: Chance, from: number, to: number): number => Math.floor(between(chance, from, to + 1))

export const oneOf = <T>(chance: Chance, values: readonly T[]): T => values[Math.floor(draw(chance) * values.length)]!

export const shuffled = <T>(chance: Chance, values: readonly T[]): T[] => {
  const all = [...values]
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(draw(chance) * (i + 1))
    ;[all[i], all[j]] = [all[j]!, all[i]!]
  }
  return all
}
