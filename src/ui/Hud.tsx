import type { View } from '../game/play.ts'
import { T } from '../i18n/texts.ts'
import { Bar } from './Bar.tsx'
import { FoundItem } from './FoundItem.tsx'
import { HeldItems } from './HeldItems.tsx'
import { Purse } from './Purse.tsx'
import { placeText } from './placeText.ts'

interface Props {
  view: View
  isTrial: boolean
  onPause: () => void
}

export const Hud = ({ view, isTrial, onPause }: Props) => {
  const { health, maxHealth, floor, room, isBossRoom, wave, waves, boss, phase, dashes, maxDashes, special, hacksilver } = view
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
        {!isTrial && <Purse held={hacksilver} />}
        <HeldItems items={view.items} shield={view.shield} />
      </div>
      <div className="place" data-keep-clear>
        {!isTrial && <strong>{placeText(floor, room, isBossRoom)}</strong>}
        {phase === 'fight' && !isBossRoom && <small>{T.wave(Math.max(1, wave), waves)}</small>}
        {phase === 'doors' && !isBossRoom && <small className="call">{view.hasChest ? T.chest : T.doors}</small>}
      </div>
      {view.found && <FoundItem key={view.items.length} id={view.found} />}
      <button className="pause" data-keep-clear aria-label={T.pause} onClick={onPause}>
        ❚❚
      </button>
      {boss !== null && (
        <div className="boss" data-keep-clear>
          <small>{T.bosses[boss.name].title}</small>
          <Bar className="boss-health" share={boss.health} />
        </div>
      )}
    </div>
  )
}
