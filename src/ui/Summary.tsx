import type { View } from '../game/play.ts'
import { T } from '../i18n/texts.ts'
import { FLOORS_OF_RUN } from '../shared/world/run.ts'
import { UpgradeList } from './UpgradeList.tsx'

interface Props {
  view: View
  isTrial: boolean
  onAgain: () => void
  onQuit: () => void
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export const Summary = ({ view: { phase, time, kills, depth, upgrades }, isTrial, onAgain, onQuit }: Props) => (
  <div className={`overlay summary ${phase}`}>
    <h2>{phase === 'lost' ? T.lost : isTrial ? T.trialWon : T.won}</h2>
    <dl>
      <dt>{T.time}</dt>
      <dd>{clock(time)}</dd>
      <dt>{T.kills}</dt>
      <dd>{kills}</dd>
      {!isTrial && (
        <>
          <dt>{T.reached}</dt>
          <dd>
            {depth + 1}/{FLOORS_OF_RUN.length}
          </dd>
        </>
      )}
    </dl>
    <UpgradeList upgrades={upgrades} />
    <div className="buttons">
      <button className="main" onClick={onAgain}>
        {T.again}
      </button>
      <button onClick={onQuit}>{T.quit}</button>
    </div>
  </div>
)
