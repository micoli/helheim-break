import { Icon } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import type { ClassName } from '../shared/world/classes.ts'
import { CLASS_ICONS } from './classIcons.ts'

interface Props {
  name: ClassName
  isChosen: boolean
  onChoose: () => void
}

export const ClassOption = ({ name, isChosen, onChoose }: Props) => (
  <button type="button" className="class-option" aria-pressed={isChosen} onClick={onChoose}>
    <Icon name={CLASS_ICONS[name]} />
    {T.classes[name].name}
  </button>
)
