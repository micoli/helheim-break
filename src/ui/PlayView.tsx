import { useSyncExternalStore } from 'react'
import type { Ending, Phase, Play } from '../game/play.ts'
import type { Speaker } from '../sound/speaker.ts'
import { EnemyMarks } from './EnemyMarks.tsx'
import { Hud } from './Hud.tsx'
import { ItemChoice } from './ItemChoice.tsx'
import { PauseMenu } from './PauseMenu.tsx'
import { Summary } from './Summary.tsx'
import { TouchControls } from './TouchControls.tsx'

interface Props {
  play: Play
  speaker: Speaker
  isTrial: boolean
  ashes: number
  onAgain: () => void
  onQuit: () => void
}

const endingOf = (phase: Phase): Ending | null => (phase === 'won' || phase === 'lost' || phase === 'abandoned' ? phase : null)

export const PlayView = ({ play, speaker, isTrial, ashes, onAgain, onQuit }: Props) => {
  const view = useSyncExternalStore(play.subscribe, play.view)
  const { phase, paused } = view
  const ending = endingOf(phase)
  return (
    <>
      <div className={`curtain ${phase === 'leaving' || phase === 'left' ? 'drawn' : ''}`} />
      {!ending && <EnemyMarks play={play} />}
      {!ending && <Hud view={view} isTrial={isTrial} onPause={() => play.pause(true)} />}
      {phase === 'choice' && !paused && <ItemChoice choices={view.choices} onPick={(id) => play.pick(id)} />}
      {!ending && !paused && phase !== 'choice' && <TouchControls controls={play.controls} view={view} />}
      {paused && (
        <PauseMenu
          view={view}
          speaker={speaker}
          isTrial={isTrial}
          onResume={() => play.pause(false)}
          onGiveUp={() => play.giveUp()}
          onQuit={onQuit}
        />
      )}
      {ending && <Summary view={view} ending={ending} isTrial={isTrial} ashes={ashes} onAgain={onAgain} onQuit={onQuit} />}
    </>
  )
}
