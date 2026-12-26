import { useState } from 'react'
import { Icon } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { amount } from './figureText.ts'

export const Purse = ({ held }: { held: number }) => {
  const [last, setLast] = useState({ held, won: 0 })
  if (held !== last.held) setLast({ held, won: held - last.held })
  return (
    <div className="purse">
      <Icon name="silver" size="s" label={T.hacksilver} />
      <span>{amount(held)}</span>
      {last.won > 0 && (
        <em key={held} aria-hidden>
          +{amount(last.won)}
        </em>
      )}
    </div>
  )
}
