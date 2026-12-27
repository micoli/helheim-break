import { Button, Frame, Heading, Icon, type IconName, Stack, StatList, Text } from '../design/index.ts'
import type { View } from '../game/play.ts'
import { T } from '../i18n/texts.ts'
import { ATTRIBUTES } from '../shared/world/attributes.ts'
import { bossOn } from '../shared/world/bosses.ts'
import type { Ending } from '../shared/world/facts.ts'
import { amount, clock } from './figureText.ts'
import { Preview } from './Preview.tsx'
import { placeText } from './placeText.ts'

export interface SummaryProps {
  view: View
  ending: Ending
  isTrial: boolean
  ashes: number
  onAgain: () => void
  onQuit: () => void
}

const ICONS: Record<Ending, IconName> = { won: 'crown', lost: 'skull', abandoned: 'boot' }

const titleOf = (ending: Ending, isTrial: boolean): string => (isTrial && ending === 'won' ? T.trialWon : T[ending])

const storyOf = ({ floor, slainBy }: View, ending: Ending, isTrial: boolean): string | null => {
  if (ending === 'lost') return slainBy && T.slainBy[slainBy]
  if (isTrial) return null
  return ending === 'won' ? T.bossBeaten(T.bosses[bossOn(floor)].name) : T.gaveUp
}

// Its body is a list of sections that scrolls above the way on.
export const Summary = ({ view, ending, isTrial, ashes, onAgain, onQuit }: SummaryProps) => {
  const { floor, room, isBossRoom, time, kills, attributes, class: name, weapon } = view
  const story = storyOf(view, ending, isTrial)
  return (
    <main className={`summary ${ending} ${isTrial ? 'trial' : ''}`}>
      <div className="summary-body">
        <div className="summary-sections">
          <Stack className="summary-ending" gap={2}>
            <Icon name={ICONS[ending]} size="xl" />
            <Heading level={1}>{titleOf(ending, isTrial)}</Heading>
            {!isTrial && (
              <Heading level={2} look="heading">
                {placeText(floor, room, isBossRoom)}
              </Heading>
            )}
            {story && <Text tone="soft">{story}</Text>}
          </Stack>
          <Stack gap={4}>
            <StatList
              stats={[
                { label: T.time, value: clock(time) },
                { label: T.kills, value: amount(kills) },
                ...(isTrial ? [] : [{ label: T.ashesEarned, value: amount(ashes) }]),
              ]}
            />
            {!isTrial && (
              <Frame frame="double" size="s">
                <Stack gap={3}>
                  <Heading level={2} look="label">
                    {T.hero}
                  </Heading>
                  <Stack className="summary-hero" row gap={3}>
                    <Preview name={name} />
                    <Preview name={weapon} />
                  </Stack>
                  <StatList
                    stats={[
                      { label: T.classTitle, value: T.classes[name].name },
                      { label: T.weapon, value: T.weapons[weapon].name },
                    ]}
                  />
                  <StatList stats={ATTRIBUTES.map((attribute) => ({ label: T.attributes[attribute], value: attributes[attribute] }))} />
                </Stack>
              </Frame>
            )}
          </Stack>
        </div>
      </div>
      <Stack className="summary-actions" row gap={3}>
        <Button look="primary" onClick={onAgain}>
          {isTrial ? T.again : T.enterRefuge}
        </Button>
        <Button onClick={onQuit}>{T.quit}</Button>
      </Stack>
    </main>
  )
}
