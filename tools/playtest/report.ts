import type { Climb } from '../../src/playtest/climber.ts'
import { type FloorFigures, figuresOfFloors, figuresOfKits, figuresOfRuns } from '../../src/playtest/goals.ts'
import { KIT_FLOOR, type KitTrial, type Trial } from '../../src/playtest/trial.ts'
import { isSame, LOADOUTS, nameOf } from '../../src/playtest/typical.ts'
import { stretchOf } from '../../src/shared/world/bosses.ts'

const percent = (share: number): string => `${(share * 100).toFixed(0)} %`

const tableOf = (heads: string[], rows: (string | number)[][]): string =>
  [heads, heads.map(() => '---'), ...rows].map((cells) => `| ${cells.join(' | ')} |`).join('\n')

const rowOf = (name: string, { fights, won, lost, seconds, shortest, longest, ...loadout }: FloorFigures) => [
  name,
  nameOf(loadout),
  fights,
  percent(won),
  `${seconds.toFixed(1)} s`,
  `${shortest} to ${longest} s`,
  percent(lost),
]

const runsRow = (name: string, climbs: Climb[]) => {
  const { runs, won, ends, minutes, deals, heals, bought } = figuresOfRuns(climbs)
  return [name, runs, percent(won), ends.join(' '), minutes.toFixed(1), deals.toFixed(1), percent(heals), percent(bought)]
}

export const reportOf = (fights: Trial[], bosses: Trial[], kits: KitTrial[], climbs: Climb[], problems: string[]): string => {
  const { true: first = [], false: later = [] } = Object.groupBy(
    climbs,
    (climb) => String(stretchOf(climb.run.floor) === 1) as 'true' | 'false',
  )
  const gates = [...Map.groupBy(later, ({ run }) => stretchOf(run.floor))].sort(([a], [b]) => a - b)
  return [
    '# Full trial of the simulated player',
    problems.length ? `**Out of the goals:**\n\n${problems.map((problem) => `- ${problem}`).join('\n')}` : '**Within every goal.**',
    '## Fights',
    tableOf(
      ['Floor', 'Hero', 'Fights', 'Won', 'Average', 'Won in', 'Health lost'],
      [
        ...figuresOfFloors(fights).map((figures) => rowOf(String(figures.floor), figures)),
        ...figuresOfFloors(bosses).map((figures) => rowOf(`Boss of ${figures.floor}`, figures)),
      ],
    ),
    `## One effect or combination only, on floor ${KIT_FLOOR}`,
    tableOf(
      ['Effects', 'Fights', 'Won', 'Health lost'],
      figuresOfKits(kits).map(({ name, fights: count, won, lost }) => [name, count, percent(won), percent(lost)]),
    ),
    '## Whole runs',
    tableOf(
      [
        'Hero',
        'Runs',
        'Won',
        'Lost on each floor of the stretch',
        'Minutes of fight when won',
        'Pieces bought or upgraded at each halt',
        'Halts able to pay a heal each time',
        'Heals bought',
      ],
      [
        ...LOADOUTS.map((loadout) =>
          runsRow(
            nameOf(loadout),
            first.filter((climb) => isSame(climb, loadout)),
          ),
        ),
        runsRow('all', first),
        ...gates.map(([stretch, own]) => runsRow(`all, from the gate of stretch ${stretch}`, own)),
      ],
    ),
  ].join('\n\n')
}
