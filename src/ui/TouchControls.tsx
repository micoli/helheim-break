import type { Controls } from '../game/controls.ts'
import type { View } from '../game/play.ts'
import { ActionButton } from './ActionButton.tsx'
import { Stick } from './Stick.tsx'

interface Props {
  controls: Controls
  view: View
}

// Shown by the style sheet on touch screens only.
export const TouchControls = ({ controls, view }: Props) => (
  <div className="touch">
    <Stick onSteer={(stick) => controls.steer(stick)} />
    <div className="actions">
      <ActionButton button="special" icon="🌀" charge={view.special} controls={controls} />
      <ActionButton button="dash" icon="👟" charge={view.dashes > 0 ? 1 : 0} controls={controls} />
      <ActionButton button="attack" icon="⚔️" charge={1} controls={controls} />
    </div>
  </div>
)
