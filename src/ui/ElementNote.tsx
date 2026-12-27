import { Icon } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import type { Element, Trigger } from '../shared/world/elements.ts'
import { ELEMENT_ICONS } from './pieceText.ts'

interface Props {
  element: Element
  trigger: Trigger
}

export const ElementNote = ({ element, trigger }: Props) => (
  <small className={`element ${element}`}>
    <Icon name={ELEMENT_ICONS[element]} size="s" />
    {T.carries[trigger](T.elements[element].name)}
  </small>
)
