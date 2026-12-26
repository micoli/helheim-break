import type { View } from '../game/play.ts'
import { T } from '../i18n/texts.ts'
import { FLOORS_OF_RUN } from '../shared/world/run.ts'
import { Bar } from './Bar.tsx'
import { UpgradeList } from './UpgradeList.tsx'

interface Props {
  view: View
  isTrial: boolean
  onPause: () => void
}

const LAST = FLOORS_OF_RUN.length - 1

export const Hud = ({ view, isTrial, onPause }: Props) => {
  const { health, maxHealth, depth, wave, waves, boss, phase, upgrades, dashes, maxDashes, special } = view
  return (
    <div className="hud">
      <div className="hero" data-keep-clear>
        <Bar className={`health ${health < maxHealth * 0.3 ? 'low' : ''}`} share={health / maxHealth} label={`${health} / ${maxHealth}`} />
        <div className="charges">
          {Array.from({ length: maxDashes }, (_, i) => (
            <em key={i} className={i < dashes ? 'full' : ''} />
          ))}
          <Bar className={`special ${special >= 1 ? 'ready' : ''}`} share={special} />
        </div>
        <UpgradeList upgrades={upgrades} />
      </div>
      <div className="place" data-keep-clear>
        {!isTrial && <strong>{depth === LAST ? T.bossRoom : T.room(depth + 1, LAST)}</strong>}
        {phase === 'fight' && boss === null && depth !== LAST && <small>{T.wave(Math.max(1, wave), waves)}</small>}
        {phase === 'doors' && <small className="call">{T.doors}</small>}
      </div>
      <button className="pause" data-keep-clear aria-label={T.pause} onClick={onPause}>
        ❚❚
      </button>
      {boss !== null && (
        <div className="boss" data-keep-clear>
          <small>{T.boss}</small>
          <Bar className="boss-health" share={boss} />
        </div>
      )}
    </div>
  )
}
