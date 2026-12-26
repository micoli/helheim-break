import { useState } from 'react'
import { T } from '../i18n/texts.ts'
import type { UpgradeId } from '../shared/world/upgrades.ts'
import type { Speaker } from '../sound/speaker.ts'

interface Props {
  speaker: Speaker
  upgrades: UpgradeId[]
  onResume: () => void
  onQuit: () => void
}

export const PauseMenu = ({ speaker, upgrades, onResume, onQuit }: Props) => {
  const [muted, setMuted] = useState(speaker.muted)
  const toggle = () => {
    speaker.mute(!muted)
    setMuted(!muted)
  }
  const resume = () => {
    speaker.wake()
    onResume()
  }
  return (
    <div className="overlay">
      <h2>{T.paused}</h2>
      {upgrades.length > 0 && (
        <ul className="effects">
          {upgrades.map((id, i) => (
            <li key={i}>
              <strong>{T.upgrades[id].name}</strong> {T.upgrades[id].effect}
            </li>
          ))}
        </ul>
      )}
      <div className="buttons">
        <button className="main" onClick={resume}>
          {T.resume}
        </button>
        <button onClick={toggle}>{muted ? T.sound : T.mute}</button>
        <button onClick={onQuit}>{T.quit}</button>
      </div>
    </div>
  )
}
