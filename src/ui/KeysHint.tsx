import { useState } from 'react'
import { Text } from '../design/index.ts'
import { type KeyAction, loadKeys } from '../game/keys.ts'
import { T } from '../i18n/texts.ts'
import { labelOf } from './keyLabels.ts'
import { useLayout } from './useLayout.ts'

const MOVES = ['up', 'left', 'down', 'right'] as const

export const KeysHint = () => {
  const [keys] = useState(loadKeys)
  const layout = useLayout()
  const first = (action: KeyAction): string => {
    const code = keys.codes[action].find((each) => each !== null)
    return code ? labelOf(code, keys, layout) : ''
  }
  return (
    <Text className="keys" tone="muted" size="small">
      {T.keys({
        move: MOVES.map(first).filter(Boolean).join(' '),
        attack: first('attack'),
        special: first('special'),
        dash: first('dash'),
      })}
    </Text>
  )
}
