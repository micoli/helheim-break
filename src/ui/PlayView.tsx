import { useSyncExternalStore } from 'react'
import type { Play } from '../game/play.ts'
import type { Speaker } from '../sound/speaker.ts'
import { EnemyMarks } from './EnemyMarks.tsx'
import { Hud } from './Hud.tsx'
import { PauseMenu } from './PauseMenu.tsx'
import { Summary } from './Summary.tsx'
import { TouchControls } from './TouchControls.tsx'

interface Props {
  play: Play
  speaker: Speaker
  isTrial: boolean
  onAgain: () => void
  onQuit: () => void
}

export const PlayView = ({ play, speaker, isTrial, onAgain, onQuit }: Props) => {
  const view = useSyncExternalStore(play.subscribe, play.view)
  const { phase, isOver, paused } = view
  return (
    <>
      <div className={`curtain ${phase === 'leaving' || phase === 'left' ? 'drawn' : ''}`} />
      <EnemyMarks play={play} />
      <Hud view={view} isTrial={isTrial} onPause={() => play.pause(true)} />
      {!isOver && !paused && <TouchControls controls={play.controls} view={view} />}
      {paused && (
        <PauseMenu speaker={speaker} isTrial={isTrial} onResume={() => play.pause(false)} onGiveUp={() => play.giveUp()} onQuit={onQuit} />
      )}
      {isOver && <Summary view={view} isTrial={isTrial} onAgain={onAgain} onQuit={onQuit} />}
    </>
  )
}
