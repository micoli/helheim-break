import { type BossName, bossOn } from './bosses.ts'
import type { ClassName } from './classes.ts'
import { FLOORS } from './fight.ts'
import { isBossFloor } from './gates.ts'
import type { Run } from './run.ts'
import type { Foe } from './state.ts'

export const ENDINGS = ['won', 'lost', 'abandoned'] as const
export type Ending = (typeof ENDINGS)[number]

// What the profile remembers of past runs, for dialogues to wait on.
export interface Facts {
  // Those ended with each class, however they ended.
  runs: Partial<Record<ClassName, number>>
  deaths: number
  surrenders: number
  // How many deaths each foe dealt.
  slainBy: Partial<Record<Foe, number>>
  beaten: Partial<Record<BossName, number>>
  // The highest floor.
  reached: number
  // The classes whose hero beat Hel.
  escaped: ClassName[]
  // How the last run ended.
  last: { class: ClassName; floor: number; ending: Ending; slainBy: Foe | null } | null
}

export const NO_FACTS: Facts = { runs: {}, deaths: 0, surrenders: 0, slainBy: {}, beaten: {}, reached: 0, escaped: [], last: null }

const oneMore = <Name extends string>(counts: Partial<Record<Name, number>>, name: Name): Partial<Record<Name, number>> => ({
  ...counts,
  [name]: (counts[name] ?? 0) + 1,
})

const classOf = ({ heroes }: Run): ClassName => heroes[0]!.class

export const withFloorWon = (facts: Facts, run: Run): Facts => {
  const { floor } = run
  const name = classOf(run)
  return {
    ...facts,
    reached: Math.max(facts.reached, floor),
    beaten: isBossFloor(floor) ? oneMore(facts.beaten, bossOn(floor)) : facts.beaten,
    escaped: floor === FLOORS && !facts.escaped.includes(name) ? [...facts.escaped, name] : facts.escaped,
  }
}

export const withRunOver = (facts: Facts, run: Run, ending: Ending, slainBy: Foe | null): Facts => {
  const name = classOf(run)
  const killer = ending === 'lost' ? slainBy : null
  return {
    ...facts,
    runs: oneMore(facts.runs, name),
    deaths: facts.deaths + (ending === 'lost' ? 1 : 0),
    surrenders: facts.surrenders + (ending === 'abandoned' ? 1 : 0),
    slainBy: killer ? oneMore(facts.slainBy, killer) : facts.slainBy,
    reached: Math.max(facts.reached, run.floor),
    last: { class: name, floor: run.floor, ending, slainBy: killer },
  }
}
