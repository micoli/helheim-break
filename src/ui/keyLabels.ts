import type { Keys } from '../game/keys.ts'
import { T } from '../i18n/texts.ts'

export type Layout = ReadonlyMap<string, string>

const ARROWS: Record<string, string> = { ArrowUp: '↑', ArrowLeft: '←', ArrowDown: '↓', ArrowRight: '→' }

// Assumed for French players until their keyboard is known, since few browsers tell it.
const AZERTY: Layout = new Map([
  ['KeyQ', 'A'],
  ['KeyW', 'Z'],
  ['KeyA', 'Q'],
  ['KeyZ', 'W'],
  ['KeyM', ','],
  ['Semicolon', 'M'],
])
const isAzertyLikely = ['fr', 'fr-fr', 'fr-be'].includes(globalThis.navigator?.language?.toLowerCase())

export const DEFAULT_LAYOUT: Layout = isAzertyLikely ? AZERTY : new Map()

export const labelOf = (code: string, { labels }: Keys, layout: Layout): string => {
  const named = T.keyNames[code] ?? ARROWS[code]
  if (named) return named
  if (code.startsWith('Digit')) return code.slice('Digit'.length)
  return labels[code] ?? layout.get(code)?.toUpperCase() ?? code.replace(/^Key/, '')
}
