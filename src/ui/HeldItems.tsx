import { Icon } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { ITEM_IDS, type ItemId, itemOf } from '../shared/world/items.ts'
import { ITEM_ICONS } from './pieceText.ts'

interface Props {
  items: readonly ItemId[]
  // Blows it still absorbs.
  shield: number
}

// Those that only absorb blows give way to what is left of the shield.
export const HeldItems = ({ items, shield }: Props) => (
  <ul className="held">
    {shield > 0 && (
      <li className="shielded">
        <Icon name="shield" size="s" label={T.shieldLeft(shield)} />
        {shield}
      </li>
    )}
    {ITEM_IDS.filter((id) => items.includes(id) && !itemOf(id).shield).map((id) => {
      const count = items.filter((held) => held === id).length
      return (
        <li key={id} className={itemOf(id).element ?? ''}>
          <Icon name={ITEM_ICONS[id]} size="s" label={T.items[id].name} />
          {count > 1 && `×${count}`}
        </li>
      )
    })}
  </ul>
)
