import { StatList } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { BOSS_NAMES } from '../shared/world/bosses.ts'
import { CLASS_NAMES } from '../shared/world/classes.ts'
import type { Facts } from '../shared/world/facts.ts'
import { amount } from './figureText.ts'

export const NewsBoard = ({ facts: { reached, deaths, surrenders, beaten, runs } }: { facts: Facts }) => (
  <StatList
    stats={[
      { label: T.highestFloor, value: amount(reached) },
      { label: T.deaths, value: amount(deaths) },
      { label: T.surrenders, value: amount(surrenders) },
      ...BOSS_NAMES.map((name) => ({ label: T.timesBeaten(T.bosses[name].name), value: amount(beaten[name] ?? 0) })),
      ...CLASS_NAMES.map((name) => ({ label: T.runsAs(T.voices[name]), value: amount(runs[name] ?? 0) })),
    ]}
  />
)
