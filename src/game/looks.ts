import { type BossName, stretchOf } from '../shared/world/bosses.ts'
import type { ClassName } from '../shared/world/classes.ts'
import type { CommonKind } from '../shared/world/rules.ts'
import type { Enemy } from '../shared/world/state.ts'
import type { Shadow } from './body.ts'
import type { PuppetName } from './gestures.ts'
import { sceneryOf } from './scenery.ts'

interface Size {
  scale: number
  // Above the ground, once to scale.
  height: number
}

// Animated by poses made on the spot, or by the clips of its model.
interface PosedLook extends Size {
  posed: 'person' | 'hound'
  model: string
}
interface PuppetLook extends Size {
  posed: null
  model: PuppetName
  shadow: Shadow
  // Whether it goes back into the ground once beaten, instead of lying on it.
  sinks?: boolean
}
export type Look = PosedLook | PuppetLook

const PERSON_HEIGHT = 1.9
const PERSON_SHADOW: Shadow = { width: 0.55, length: 0.55 }

const person = (model: string, scale = 1): Look => ({ posed: 'person', model, scale, height: PERSON_HEIGHT * scale })
const hound = (model: string, scale: number): Look => ({ posed: 'hound', model, scale, height: 1.94 * scale })
const puppet = (model: PuppetName, scale = 1, height = PERSON_HEIGHT, shadow = PERSON_SHADOW): PuppetLook => ({
  posed: null,
  model,
  scale,
  height: height * scale,
  shadow,
})

const BRUTE = 1.35

const LOOKS: Record<CommonKind | BossName, Look> = {
  rusher: person('rusher'),
  shooter: person('shooter'),
  brute: person('brute', BRUTE),
  'shield-bearer': puppet('shield-bearer', 1.1),
  'venom-rusher': puppet('venom-rusher'),
  bomber: puppet('bomber', 1.05),
  'gale-shooter': puppet('gale-shooter'),
  summoner: puppet('summoner', 1.05, 2.1),
  'iron-brute': puppet('iron-brute', 1.5),
  wraith: puppet('wraith', 1.1),
  'frost-rusher': puppet('frost-rusher'),
  'hall-brute': puppet('hall-brute', 1.45),
  garm: hound('garm', 1.55),
  modgud: puppet('modgud', 1.55, 2),
  nidhogg: { ...puppet('nidhogg', 1.05, 3.2, { width: 1.3, length: 1.9 }), sinks: true },
  hrym: puppet('hrym', 1.75),
  hraesvelg: puppet('hraesvelg', 1, 3.2, { width: 1.5, length: 1.3 }),
  'garm-unbound': hound('garm-unbound', 1.65),
  'modgud-doubled': puppet('modgud-doubled', 1.6, 2),
  'nidhogg-gorged': { ...puppet('nidhogg-gorged', 1.12, 3.2, { width: 1.4, length: 2 }), sinks: true },
  'hrym-rimed': puppet('hrym-rimed', 1.85),
  hel: puppet('hel', 1.6, 2.1),
}

// What a stretch gives the first kinds instead of their own model.
const STAND_INS: Partial<Record<string, Look>> = {
  oathbreaker: puppet('oathbreaker'),
  'bridge-watcher': puppet('bridge-watcher'),
  drowned: puppet('drowned'),
  bloated: puppet('bloated', BRUTE),
  deckhand: puppet('deckhand'),
  oarsman: puppet('oarsman', BRUTE),
  plucked: puppet('plucked'),
  'crag-breaker': puppet('crag-breaker', BRUTE),
  whelp: puppet('whelp', 0.62, 1.94, { width: 0.6, length: 1.2 }),
  'cave-watcher': puppet('cave-watcher'),
  wolfskin: puppet('wolfskin'),
  'wood-stalker': puppet('wood-stalker'),
  'root-seer': puppet('root-seer'),
  barkskin: puppet('barkskin', BRUTE),
  'ice-watcher': puppet('ice-watcher'),
  'rime-brute': puppet('rime-brute', BRUTE),
  'hall-servant': puppet('hall-servant'),
  'hall-guard': puppet('hall-guard'),
}

export const FOE_MODELS = [...Object.values(LOOKS), ...Object.values(STAND_INS)].map((look) => look!.model)

// Named after their files.
export const HERO_MODELS: Record<ClassName, string> = { berserker: 'hero', scout: 'scout', hunter: 'hunter', volva: 'volva' }

export const lookOf = ({ kind, boss }: Pick<Enemy, 'kind' | 'boss'>, floor: number): Look => {
  if (kind === 'boss') return LOOKS[boss!]
  const model = sceneryOf(stretchOf(floor)).looks[kind]
  return (model && STAND_INS[model]) || LOOKS[kind]
}
