import { Button, Heading, Stack, StatList } from '../design/index.ts'
import type { View } from '../game/play.ts'
import { T } from '../i18n/texts.ts'
import { placeText } from './placeText.ts'

interface Props {
  view: View
  isTrial: boolean
  onAgain: () => void
  onQuit: () => void
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

const titleOf = (phase: View['phase'], isTrial: boolean): string => {
  if (phase === 'lost') return T.lost
  if (phase === 'abandoned') return T.abandoned
  return isTrial ? T.trialWon : T.won
}

export const Summary = ({ view: { phase, time, kills, floor, room, isBossRoom }, isTrial, onAgain, onQuit }: Props) => (
  <div className={`overlay summary ${phase}`}>
    <Heading>{titleOf(phase, isTrial)}</Heading>
    <StatList
      stats={[
        ...(isTrial ? [] : [{ label: T.reached, value: placeText(floor, room, isBossRoom) }]),
        { label: T.time, value: clock(time) },
        { label: T.kills, value: kills },
      ]}
    />
    <Stack className="buttons" row gap={3}>
      <Button look="primary" onClick={onAgain}>
        {T.again}
      </Button>
      <Button onClick={onQuit}>{T.quit}</Button>
    </Stack>
  </div>
)
