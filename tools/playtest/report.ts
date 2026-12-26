import type { Climb } from '../../src/playtest/climber.ts'
import { type FloorFigures, figuresOfFloors, figuresOfRuns } from '../../src/playtest/goals.ts'
import type { Trial } from '../../src/playtest/trial.ts'
import { WEAPON_NAMES } from '../../src/shared/world/weapons.ts'

const percent = (share: number): string => `${(share * 100).toFixed(0)} %`

const tableOf = (heads: string[], rows: (string | number)[][]): string =>
  [heads, heads.map(() => '---'), ...rows].map((cells) => `| ${cells.join(' | ')} |`).join('\n')

const rowOf = (name: string, { weapon, fights, won, lost, seconds, shortest, longest }: FloorFigures) => [
  name,
  weapon,
  fights,
  percent(won),
  `${seconds.toFixed(1)} s`,
  `${shortest} to ${longest} s`,
  percent(lost),
]

const runsRow = (name: string, climbs: Climb[]) => {
  const { runs, won, ends, minutes, left, heals, bought } = figuresOfRuns(climbs)
  return [name, runs, percent(won), ends.join(' '), minutes.toFixed(1), left, percent(heals), percent(bought)]
}

export const reportOf = (fights: Trial[], bosses: Trial[], climbs: Climb[], problems: string[]): string =>
  [
    '# Full trial of the simulated player',
    problems.length ? `**Out of the goals:**\n\n${problems.map((problem) => `- ${problem}`).join('\n')}` : '**Within every goal.**',
    '## Fights',
    tableOf(
      ['Floor', 'Weapon', 'Fights', 'Won', 'Average', 'Won in', 'Health lost'],
      [
        ...figuresOfFloors(fights).map((figures) => rowOf(String(figures.floor), figures)),
        ...figuresOfFloors(bosses).map((figures) => rowOf('Boss', figures)),
      ],
    ),
    '## Whole runs',
    tableOf(
      [
        'Weapon',
        'Runs',
        'Won',
        'Lost on floors 1 to 10',
        'Minutes of fight when won',
        'Hacksilver left',
        'Halts able to pay a heal each time',
        'Heals bought',
      ],
      [
        ...WEAPON_NAMES.map((weapon) =>
          runsRow(
            weapon,
            climbs.filter((climb) => climb.weapon === weapon),
          ),
        ),
        runsRow('all', climbs),
      ],
    ),
  ].join('\n\n')
