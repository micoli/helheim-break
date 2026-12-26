import { T } from '../i18n/texts.ts'

// Shown by the style sheet on a phone held upright.
export const RotateHint = () => (
  <div className="rotate">
    <span>📱</span>
    <p>{T.turn}</p>
  </div>
)
