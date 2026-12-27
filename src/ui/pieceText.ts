import type { IconName } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import type { Element } from '../shared/world/elements.ts'
import type { Slot, WornSlot } from '../shared/world/equipment.ts'
import type { ItemId } from '../shared/world/items.ts'
import type { WeaponName } from '../shared/world/weapons.ts'

export const SLOT_ICONS: Record<WornSlot, IconName> = { armour: 'shield', boots: 'boot', amulet: 'gem' }

// A weapon goes by its kind.
export const pieceName = (slot: Slot, weapon: WeaponName): string => (slot === 'weapon' ? T.weapons[weapon].name : T.pieces[slot].name)

export const pieceIcon = (slot: Slot, weapon: WeaponName): IconName => (slot === 'weapon' ? weapon : SLOT_ICONS[slot])

export const ELEMENT_ICONS: Record<Element, IconName> = { fire: 'flame', frost: 'frost', lightning: 'bolt', blood: 'drop' }

export const ITEM_ICONS: Record<ItemId, IconName> = {
  'burning-blade': 'sword',
  'thunder-gauntlets': 'hammer',
  'blood-cup': 'potion',
  'frost-boots': 'boot',
  'ice-crown': 'crown',
  'storm-rune': 'rune-staff',
  'fenrir-claw': 'claw',
  'ember-cloak': 'cloak',
  'raven-eye': 'eye',
  'sleipnir-shoe': 'horseshoe',
  'oak-shield': 'shield',
}
