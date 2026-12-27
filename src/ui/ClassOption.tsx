import { T } from '../i18n/texts.ts'
import type { ClassName } from '../shared/world/classes.ts'
import { Preview } from './Preview.tsx'

interface Props {
  name: ClassName
  isChosen: boolean
  onChoose: () => void
}

export const ClassOption = ({ name, isChosen, onChoose }: Props) => (
  <button type="button" className="class-option" aria-pressed={isChosen} onClick={onChoose}>
    <Preview name={name} />
    {T.classes[name].name}
  </button>
)
