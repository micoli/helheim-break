import { PROP_NAMES } from '../shared/room/catalog.ts'
import { WORN_SLOTS } from '../shared/world/equipment.ts'
import { WEAPON_NAMES } from '../shared/world/weapons.ts'
import { FOE_MODELS, HERO_MODELS } from './looks.ts'
import { SCENERIES } from './scenery.ts'

// All the game may load, named after their files.
export const USED_MODELS: ReadonlySet<string> = new Set([
  ...Object.values(HERO_MODELS),
  ...FOE_MODELS,
  ...WEAPON_NAMES,
  ...WORN_SLOTS,
  ...PROP_NAMES,
  ...SCENERIES.flatMap(({ props }) => Object.values(props)),
  'chest',
])
