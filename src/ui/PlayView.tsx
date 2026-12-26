import { useSyncExternalStore } from 'react'
import type { Play } from '../game/play.ts'
import type { Speaker } from '../sound/speaker.ts'
import { EnemyMarks } from './EnemyMarks.tsx'
import { Hud } from './Hud.tsx'
import { PauseMenu } from './PauseMenu.tsx'
import { Summary } from './Summary.tsx'
import { TouchControls } from './TouchControls.tsx'
import { UpgradeChoice } from './UpgradeChoice.tsx'

interface Props {
  play: Play
  speaker: Speaker
  isTrial: boolean
  onAgain: () => void
  onQuit: () => void
}

export const PlayView = ({ play, speaker, isTrial, onAgain, onQuit }: Props) => {
  const view = useSyncExternalStore(play.subscribe, play.view)
  const { phase, paused, choices } = view
  const isOver = phase === 'won' || phase === 'lost'
  return (
    <>
      <div className={`curtain ${phase === 'leaving' ? 'drawn' : ''}`} />
      <EnemyMarks play={play} />
      <Hud view={view} isTrial={isTrial} onPause={() => play.pause(true)} />
      {!isOver && !paused && phase !== 'choosing' && <TouchControls controls={play.controls} view={view} />}
      {phase === 'choosing' && !paused && <UpgradeChoice choices={choices} owned={view.upgrades} onChoose={(id) => play.choose(id)} />}
      {paused && <PauseMenu speaker={speaker} upgrades={view.upgrades} onResume={() => play.pause(false)} onQuit={onQuit} />}
      {isOver && <Summary view={view} isTrial={isTrial} onAgain={onAgain} onQuit={onQuit} />}
    </>
  )
}
