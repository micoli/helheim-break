import type { IconName } from '../design/index.ts'
import type { PreviewName } from '../game/previews.ts'
import { T } from '../i18n/texts.ts'
import { effectOf } from '../shared/world/effects.ts'
import { type UnlockId, unlockOf } from '../shared/world/unlocks.ts'
import { ELEMENT_ICONS, ITEM_ICONS } from './pieceText.ts'

interface UnlockLook {
  icon: IconName
  preview?: PreviewName
  name: string
  text: string
}

export const unlockLook = (id: UnlockId): UnlockLook => {
  const unlock = unlockOf(id)
  if (unlock.kind === 'item') return { icon: ITEM_ICONS[unlock.item], name: T.items[unlock.item].name, text: T.items[unlock.item].effect }
  if (unlock.kind === 'effect') {
    const { name, effect } = T.effects[unlock.effect]
    const { element, slots } = effectOf(unlock.effect)
    const places = slots.map((slot) => (slot === 'weapon' ? T.weapon : T.pieces[slot].name)).join(', ')
    return { icon: ELEMENT_ICONS[element], name, text: `${effect}. ${T.foundOn(places)}` }
  }
  const { name, text } = T.weapons[unlock.weapon]
  return {
    icon: unlock.weapon,
    preview: unlock.weapon,
    name,
    text: `${text} ${T.usedBy(unlock.classes.map((each) => T.classes[each].name).join(', '))}`,
  }
}
