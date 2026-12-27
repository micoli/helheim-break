import { STRETCH, stretchOf } from '../shared/world/bosses.ts'
import { CLASS_NAMES } from '../shared/world/classes.ts'
import type { Climb } from './climber.ts'
import type { KitTrial, Trial } from './trial.ts'
import { isSame, LOADOUTS, type Loadout, nameOf } from './typical.ts'

type Bounds = readonly [least: number, most: number]

export const GOALS = {
  // Seconds a won fight lasts, on average over the rooms of a floor, for each class and weapon.
  floor: [30, 90],
  // The same in one room, whose size and waves make it shorter or longer than others.
  room: [18, 110],
  // How far the average of a class with a weapon may be above that of the quickest, on the same floor.
  classes: 1.25,
  // The same past the first stretch, where points and pieces add up, then against a boss, where only one enemy can be hit.
  deepClasses: 1.4,
  deepBosses: 2,
  // With one effect or one combination only: the share of fights won, since none may be needed, and how much less health
  // than with the usual mix may be lost, since none may be enough.
  kits: { won: 0.7, spared: 0.12 },
  // How much longer fights may be on a floor than on the one before.
  step: 1.2,
  // The share of whole runs that are won.
  won: [0.35, 0.6],
  // The same from the gate of a later stretch, with what its shop gives.
  deepWon: [0.25, 0.95],
  // Between the shares of two classes.
  wonGap: 0.2,
  // The share of runs lost on the first two floors, then that of lost runs that end on floor 5 or later.
  early: 0.02,
  late: 0.8,
  // Pieces bought or upgraded at each halt, on average: hacksilver must keep a use, and choices remain.
  deals: [1, 3],
  // The share of halts where someone who buys a full heal each time could still pay for one.
  heals: [0.3, 0.78],
} as const satisfies Record<string, number | Bounds | Record<string, number>>

export const average = (values: number[]): number => values.reduce((sum, value) => sum + value, 0) / values.length

const shareOf = (values: boolean[]): number => values.filter(Boolean).length / Math.max(1, values.length)

const isOut = (value: number, [least, most]: Bounds): boolean => !(value >= least && value <= most)

export interface FloorFigures extends Loadout {
  floor: number
  fights: number
  // Shares, then seconds.
  won: number
  lost: number
  seconds: number
  shortest: number
  longest: number
}

export const figuresOfFloors = (trials: Trial[]): FloorFigures[] =>
  [...new Set(trials.map(({ floor }) => floor))]
    .sort((a, b) => a - b)
    .flatMap((floor) =>
      LOADOUTS.flatMap((loadout) => {
        const own = trials.filter((trial) => trial.floor === floor && isSame(trial, loadout))
        if (!own.length) return []
        const seconds = own.filter(({ won }) => won).map((trial) => trial.seconds)
        return {
          floor,
          ...loadout,
          fights: own.length,
          won: seconds.length / own.length,
          lost: average(own.map(({ lost }) => lost)),
          seconds: average(seconds),
          shortest: Math.min(...seconds),
          longest: Math.max(...seconds),
        }
      }),
    )

const mostBetween = (floor: number, isBoss: boolean): number => {
  if (stretchOf(floor) === 1) return GOALS.classes
  return isBoss ? GOALS.deepBosses : GOALS.deepClasses
}

export const problemsOfFights = (trials: Trial[], isBoss = false): string[] => {
  const floors = figuresOfFloors(trials)
  const problems = floors
    .filter(({ seconds }) => isOut(seconds, GOALS.floor))
    .map((each) => `floor ${each.floor}, ${nameOf(each)}: fights last ${each.seconds.toFixed(1)} s on average`)
  for (const each of floors) {
    const { floor, seconds } = each
    const quickest = floors.filter((other) => other.floor === floor).reduce((a, b) => (b.seconds < a.seconds ? b : a))
    if (seconds > quickest.seconds * mostBetween(floor, isBoss))
      problems.push(`floor ${floor}: fights last much longer for the ${nameOf(each)} than for the ${nameOf(quickest)}`)
    const before = floors.find((other) => other.floor === floor - 1 && isSame(other, each))
    if (before && seconds > before.seconds * GOALS.step) problems.push(`floor ${floor}, ${nameOf(each)}: fights suddenly last longer`)
  }
  const places = Map.groupBy(trials, (trial) => `${trial.room} on floor ${trial.floor}, ${nameOf(trial)}`)
  for (const [place, tried] of places) {
    const won = tried.filter((trial) => trial.won).map(({ seconds }) => seconds)
    if (!won.length) problems.push(`${place}: never won`)
    else if (isOut(average(won), GOALS.room)) problems.push(`${place}: lasts ${average(won).toFixed(0)} s`)
  }
  return problems
}

export interface KitFigures {
  name: string
  fights: number
  won: number
  lost: number
}

export const USUAL = 'usual mix'

export const figuresOfKits = (trials: KitTrial[]): KitFigures[] =>
  [...Map.groupBy(trials, ({ kit }) => kit?.join(' + ') ?? USUAL)].map(([name, own]) => ({
    name,
    fights: own.length,
    won: shareOf(own.map(({ won }) => won)),
    lost: average(own.map(({ lost }) => lost)),
  }))

export const problemsOfKits = (trials: KitTrial[]): string[] => {
  const figures = figuresOfKits(trials)
  const usual = figures.find(({ name }) => name === USUAL)
  if (!usual) return []
  return figures.flatMap(({ name, won, lost }) => {
    if (won < GOALS.kits.won) return [`with only ${name}, ${(won * 100).toFixed(0)} % of fights are won`]
    return lost < usual.lost - GOALS.kits.spared ? [`${name} is worth more than the usual mix by itself`] : []
  })
}

// Whether each halt of a run could still pay for a full heal, had one been bought at every halt before and nothing else.
const healsPaid = ({ halts }: Climb): boolean[] => {
  let [healed, spentAlways] = [0, 0]
  return halts.map(({ held, spent, price, bought }) => {
    const canPay = held + spent + healed - spentAlways >= price
    if (bought) healed += price
    if (canPay) spentAlways += price
    return canPay
  })
}

export interface RunFigures {
  runs: number
  won: number
  // How many runs were lost on each floor of their stretch, the first one first.
  ends: number[]
  minutes: number
  deals: number
  heals: number
  bought: number
}

export const figuresOfRuns = (climbs: Climb[]): RunFigures => {
  const won = climbs.filter((climb) => climb.won)
  return {
    runs: climbs.length,
    won: won.length / climbs.length,
    ends: Array.from({ length: STRETCH }, (_, i) => climbs.filter((climb) => !climb.won && (climb.run.floor - 1) % STRETCH === i).length),
    minutes: average(won.map(({ run }) => run.time / 60)),
    deals: average(climbs.flatMap(({ halts }) => halts.map(({ deals }) => deals))),
    heals: shareOf(climbs.flatMap(healsPaid)),
    bought: shareOf(climbs.flatMap(({ halts }) => halts.map(({ bought }) => bought))),
  }
}

const sum = (values: number[]): number => values.reduce((total, value) => total + value, 0)

export const problemsOfDeepRuns = (climbs: Climb[]): string[] =>
  [...Map.groupBy(climbs, ({ run }) => stretchOf(run.floor))].flatMap(([stretch, own]) => {
    const { won } = figuresOfRuns(own)
    return isOut(won, GOALS.deepWon) ? [`${(won * 100).toFixed(0)} % of runs from the gate of stretch ${stretch} are won`] : []
  })

export const problemsOfRuns = (climbs: Climb[]): string[] => {
  const { runs, won, ends, deals, heals } = figuresOfRuns(climbs)
  const shares = CLASS_NAMES.map((name) => climbs.filter((climb) => climb.class === name))
    .filter((own) => own.length)
    .map((own) => figuresOfRuns(own).won)
  const [early, late] = [sum(ends.slice(0, 2)) / runs, sum(ends.slice(4)) / Math.max(1, sum(ends))]
  const percent = (share: number) => `${(share * 100).toFixed(0)} %`
  return [
    isOut(won, GOALS.won) && `${percent(won)} of runs are won`,
    Math.max(...shares) - Math.min(...shares) > GOALS.wonGap && `runs are won much more often by one class: ${shares.map(percent)}`,
    early > GOALS.early && `${percent(early)} of runs are lost on the first two floors`,
    late < GOALS.late && `only ${percent(late)} of lost runs reach floor 5`,
    isOut(deals, GOALS.deals) && `${deals.toFixed(1)} pieces are bought or upgraded at each halt`,
    isOut(heals, GOALS.heals) && `a full heal can be paid at ${percent(heals)} of halts`,
  ].filter((problem) => problem !== false)
}
