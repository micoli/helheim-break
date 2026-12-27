import { Heading, Icon, Stack, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { ITEM_IDS, type ItemId, itemOf } from '../shared/world/items.ts'
import { ElementNote } from './ElementNote.tsx'
import { ITEM_ICONS } from './pieceText.ts'

interface Props {
  items: readonly ItemId[]
  shield: number
}

export const ItemList = ({ items, shield }: Props) => {
  const held = ITEM_IDS.filter((id) => items.includes(id))
  if (!held.length) return null
  return (
    <Stack gap={2}>
      <Heading level={2} look="heading">
        {T.itemsTitle}
      </Heading>
      <Text tone="soft" size="small">
        {T.itemsNote}
      </Text>
      <ul className="combinations">
        {held.map((id) => {
          const { element, trigger, shield: absorbs } = itemOf(id)
          const count = items.filter((each) => each === id).length
          return (
            <li key={id}>
              <Icon name={ITEM_ICONS[id]} size="s" />
              <span>
                <strong>
                  {T.items[id].name}
                  {count > 1 && ` ×${count}`}
                </strong>{' '}
                · {absorbs ? T.shieldLeft(shield) : T.items[id].effect}
                {element && <ElementNote element={element} trigger={trigger} />}
              </span>
            </li>
          )
        })}
      </ul>
    </Stack>
  )
}
