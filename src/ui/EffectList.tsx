import { T } from '../i18n/texts.ts'
import { type EffectId, effectOf } from '../shared/world/effects.ts'
import { ElementNote } from './ElementNote.tsx'

export const EffectList = ({ effects }: { effects: readonly EffectId[] }) => {
  if (!effects.length) return null
  return (
    <ul className="effects">
      {effects.map((id) => (
        <li key={id}>
          <strong>{T.effects[id].name}</strong> · {T.effects[id].effect}
          <ElementNote {...effectOf(id)} />
        </li>
      ))}
    </ul>
  )
}
