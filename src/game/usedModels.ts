import { PROP_NAMES } from '../shared/room/catalog.ts'
import { WEAPON_NAMES } from '../shared/world/weapons.ts'
import { FOE_MODELS, HERO_MODELS } from './looks.ts'

// All the game may load, named after their files.
export const USED_MODELS: ReadonlySet<string> = new Set([
  ...Object.values(HERO_MODELS),
  ...FOE_MODELS,
  ...WEAPON_NAMES,
  ...PROP_NAMES,
  'chest',
])
