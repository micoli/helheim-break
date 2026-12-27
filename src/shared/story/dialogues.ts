import { CLASS_NAMES, type ClassName } from '../world/classes.ts'
import type { Facts } from '../world/facts.ts'
import type { Foe } from '../world/state.ts'

export const RESIDENTS = ['keeper', 'smith', 'ratatoskr'] as const
export type Resident = (typeof RESIDENTS)[number]

// A hero goes by the name of their class.
export type Voice = Resident | 'hel' | ClassName

// Whom to visit to hear it; or else after a death, or once Hel is beaten.
export type Place = Resident | 'death' | 'ending'

interface Dialogue {
  place: Place
  // Who says each line.
  voices: readonly Voice[]
  when: (facts: Facts) => boolean
}

type When = Dialogue['when']

const always: When = () => true
const deaths =
  (count: number): When =>
  (facts) =>
    facts.deaths >= count
const reached =
  (floor: number): When =>
  (facts) =>
    facts.reached >= floor
const garmBeaten: When = ({ beaten }) => (beaten.garm ?? 0) > 0
const everyClass: When = ({ runs }) => CLASS_NAMES.every((name) => runs[name])

const isLost: When = ({ last }) => last?.ending === 'lost'
const diedOn =
  (floor: number): When =>
  (facts) =>
    isLost(facts) && facts.last?.floor === floor
const diedTimes =
  (count: number): When =>
  (facts) =>
    isLost(facts) && facts.deaths >= count
const slainBy =
  (foe: Foe, count: number): When =>
  ({ last, slainBy }) =>
    last?.slainBy === foe && (slainBy[foe] ?? 0) >= count
const surrendered =
  (count: number): When =>
  ({ last, surrenders }) =>
    last?.ending === 'abandoned' && surrenders >= count

// The hero back from the last run is the one who speaks, until they escape.
const afterRuns =
  (name: ClassName, count: number): When =>
  ({ last, runs, escaped }) =>
    last?.class === name && (runs[name] ?? 0) >= count && !escaped.includes(name)
const escapedAs =
  (name: ClassName): When =>
  ({ escaped }) =>
    escaped.includes(name)

// In each place, the first one whose time has come is played.
export const DIALOGUES = {
  'keeper-welcome': { place: 'keeper', voices: ['keeper', 'keeper', 'keeper'], when: always },
  'smith-welcome': { place: 'smith', voices: ['smith', 'smith', 'smith'], when: always },
  'ratatoskr-welcome': { place: 'ratatoskr', voices: ['ratatoskr', 'ratatoskr', 'ratatoskr', 'ratatoskr'], when: always },

  'berserker-1': { place: 'smith', voices: ['smith', 'berserker', 'smith', 'berserker'], when: afterRuns('berserker', 1) },
  'berserker-2': {
    place: 'smith',
    voices: ['smith', 'berserker', 'smith', 'berserker', 'berserker'],
    when: afterRuns('berserker', 3),
  },
  'berserker-3': { place: 'smith', voices: ['berserker', 'smith', 'berserker', 'smith'], when: afterRuns('berserker', 6) },
  'scout-1': { place: 'ratatoskr', voices: ['ratatoskr', 'scout', 'ratatoskr', 'scout'], when: afterRuns('scout', 1) },
  'scout-2': { place: 'ratatoskr', voices: ['scout', 'ratatoskr', 'scout', 'scout', 'ratatoskr'], when: afterRuns('scout', 3) },
  'scout-3': { place: 'ratatoskr', voices: ['ratatoskr', 'scout', 'ratatoskr', 'scout'], when: afterRuns('scout', 6) },
  'hunter-1': { place: 'keeper', voices: ['keeper', 'hunter', 'keeper', 'hunter'], when: afterRuns('hunter', 1) },
  'hunter-2': { place: 'keeper', voices: ['hunter', 'keeper', 'hunter', 'hunter', 'keeper'], when: afterRuns('hunter', 3) },
  'hunter-3': { place: 'keeper', voices: ['keeper', 'hunter', 'keeper', 'hunter'], when: afterRuns('hunter', 6) },
  'volva-1': { place: 'keeper', voices: ['keeper', 'volva', 'keeper', 'volva'], when: afterRuns('volva', 1) },
  'volva-2': { place: 'keeper', voices: ['volva', 'keeper', 'volva', 'volva', 'keeper'], when: afterRuns('volva', 3) },
  'volva-3': { place: 'keeper', voices: ['keeper', 'volva', 'volva', 'keeper'], when: afterRuns('volva', 6) },

  'keeper-garm': { place: 'keeper', voices: ['keeper', 'keeper', 'keeper'], when: garmBeaten },
  'keeper-first-death': { place: 'keeper', voices: ['keeper', 'keeper'], when: deaths(1) },
  'keeper-tenth-death': { place: 'keeper', voices: ['keeper', 'keeper', 'keeper'], when: deaths(10) },
  'smith-garm': { place: 'smith', voices: ['smith', 'smith', 'smith'], when: garmBeaten },
  'smith-floor-3': { place: 'smith', voices: ['smith', 'smith'], when: reached(3) },
  'smith-floor-7': { place: 'smith', voices: ['smith', 'smith', 'smith'], when: reached(7) },
  'ratatoskr-garm': { place: 'ratatoskr', voices: ['ratatoskr', 'ratatoskr', 'ratatoskr'], when: garmBeaten },
  'ratatoskr-floor-5': { place: 'ratatoskr', voices: ['ratatoskr', 'ratatoskr', 'ratatoskr'], when: reached(5) },
  'ratatoskr-four': { place: 'ratatoskr', voices: ['ratatoskr', 'ratatoskr', 'ratatoskr'], when: everyClass },
  'ratatoskr-fifth-death': { place: 'ratatoskr', voices: ['ratatoskr', 'ratatoskr'], when: deaths(5) },

  'hel-first-death': { place: 'death', voices: ['hel', 'hel', 'hel'], when: isLost },
  'hel-first-surrender': { place: 'death', voices: ['hel', 'hel'], when: surrendered(1) },
  'hel-surrender-again': { place: 'death', voices: ['hel', 'hel'], when: surrendered(4) },
  'hel-after-garm': { place: 'death', voices: ['hel', 'hel', 'hel'], when: (facts) => isLost(facts) && garmBeaten(facts) },
  'hel-garm': { place: 'death', voices: ['hel', 'hel'], when: slainBy('garm', 1) },
  'hel-garm-again': { place: 'death', voices: ['hel', 'hel'], when: slainBy('garm', 4) },
  'hel-floor-1': { place: 'death', voices: ['hel', 'hel'], when: diedOn(1) },
  'hel-floor-5': { place: 'death', voices: ['hel', 'hel'], when: diedOn(5) },
  'hel-floor-9': { place: 'death', voices: ['hel', 'hel'], when: diedOn(9) },
  'hel-rusher': { place: 'death', voices: ['hel', 'hel'], when: slainBy('rusher', 2) },
  'hel-shooter': { place: 'death', voices: ['hel', 'hel'], when: slainBy('shooter', 2) },
  'hel-brute': { place: 'death', voices: ['hel', 'hel'], when: slainBy('brute', 2) },
  'hel-rusher-again': { place: 'death', voices: ['hel', 'hel'], when: slainBy('rusher', 8) },
  'hel-shooter-again': { place: 'death', voices: ['hel', 'hel'], when: slainBy('shooter', 8) },
  'hel-brute-again': { place: 'death', voices: ['hel', 'hel'], when: slainBy('brute', 8) },
  'hel-10-deaths': { place: 'death', voices: ['hel', 'hel'], when: diedTimes(10) },
  'hel-25-deaths': { place: 'death', voices: ['hel', 'hel', 'hel'], when: diedTimes(25) },
  'hel-50-deaths': { place: 'death', voices: ['hel', 'hel', 'hel'], when: diedTimes(50) },

  'berserker-end': { place: 'ending', voices: ['hel', 'berserker', 'hel', 'berserker', 'berserker'], when: escapedAs('berserker') },
  'scout-end': { place: 'ending', voices: ['hel', 'scout', 'hel', 'scout', 'scout'], when: escapedAs('scout') },
  'hunter-end': { place: 'ending', voices: ['hel', 'hunter', 'hel', 'hunter', 'hunter'], when: escapedAs('hunter') },
  'volva-end': { place: 'ending', voices: ['hel', 'volva', 'hel', 'volva', 'volva'], when: escapedAs('volva') },
  'true-end': {
    place: 'ending',
    voices: ['hel', 'volva', 'berserker', 'scout', 'hunter', 'hel'],
    when: ({ escaped }) => CLASS_NAMES.every((name) => escaped.includes(name)),
  },
} as const satisfies Record<string, Dialogue>

export type DialogueId = keyof typeof DIALOGUES

export const DIALOGUE_IDS = Object.keys(DIALOGUES) as DialogueId[]
