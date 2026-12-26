import { T } from '../i18n/texts.ts'
import type { Run } from '../shared/world/run.ts'

interface Props {
  saved: Run | null
  message: string
  canStart: boolean
  onStart: () => void
  onResume: () => void
}

export const TitleScreen = ({ saved, message, canStart, onStart, onResume }: Props) => (
  <div className="title">
    <h1>{T.title}</h1>
    <p>{message || T.tagline}</p>
    <div className="buttons">
      {saved && (
        <button className="main" onClick={onResume}>
          {T.resumeRun(saved.depth + 1)}
        </button>
      )}
      <button className={saved ? '' : 'main'} disabled={!canStart} onClick={onStart}>
        {T.start}
      </button>
    </div>
    <p className="keys">{T.keys}</p>
  </div>
)
