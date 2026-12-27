import { Icon } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import type { ItemId } from '../shared/world/items.ts'
import { ITEM_ICONS } from './pieceText.ts'

export const FoundItem = ({ id }: { id: ItemId }) => (
  <div className="found" role="status">
    <Icon name={ITEM_ICONS[id]} />
    <span>
      <strong>{T.chestFound(T.items[id].name)}</strong>
      <br />
      {T.items[id].effect}
    </span>
  </div>
)
