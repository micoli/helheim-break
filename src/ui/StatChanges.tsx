import { T } from '../i18n/texts.ts'
import type { HeroSheet } from '../shared/world/state.ts'
import { type StatName, statsOf } from '../shared/world/stats.ts'
import { WEAPONS } from '../shared/world/weapons.ts'
import { Change } from './Change.tsx'
import { figureText, isLowerBetter } from './figureText.ts'

const isWorse = (name: StatName, before: HeroSheet, after: HeroSheet, from: number, to: number): boolean => {
  const blowOf = ({ weapon }: HeroSheet) => (name === 'damage' ? WEAPONS[weapon].blows[0]!.damage : 1)
  const gain = to * blowOf(after) - from * blowOf(before)
  return isLowerBetter(name) ? gain > 0 : gain < 0
}

interface Props {
  before: HeroSheet
  after: HeroSheet
}

// Only what the change acts on.
export const StatChanges = ({ before, after }: Props) => {
  const [from, to] = [statsOf(before), statsOf(after)]
  const names = Object.keys(T.figures) as StatName[]
  const textOf = (name: StatName, { weapon, class: heroClass }: HeroSheet, value: number) => figureText(name, value, weapon, heroClass)
  return (
    <dl className="figures">
      {names
        .map((name) => ({ name, old: textOf(name, before, from[name]), next: textOf(name, after, to[name]) }))
        .filter(({ old, next }) => old !== next)
        .map(({ name, old, next }) => (
          <div key={name}>
            <dt>{T.figures[name]}</dt>
            <dd>
              <Change before={old} after={next} isWorse={isWorse(name, before, after, from[name], to[name])} />
            </dd>
          </div>
        ))}
    </dl>
  )
}
