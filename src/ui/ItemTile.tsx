import { Frame, Icon } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { type ItemId, itemOf } from '../shared/world/items.ts'
import { ElementNote } from './ElementNote.tsx'
import { ITEM_ICONS } from './pieceText.ts'

interface Props {
  id: ItemId
  isOpen: boolean
  onPick: () => void
}

export const ItemTile = ({ id, isOpen, onPick }: Props) => {
  const { element, trigger } = itemOf(id)
  return (
    <button type="button" className="item" disabled={!isOpen} onClick={onPick}>
      <Frame className="item-frame" frame="double" size="s">
        <Icon name={ITEM_ICONS[id]} size="l" />
        <span>
          <strong>{T.items[id].name}</strong>
          {T.items[id].effect}
          {element && <ElementNote element={element} trigger={trigger} />}
        </span>
      </Frame>
    </button>
  )
}
