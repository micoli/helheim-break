import { beastClips, houndClips } from './beastClips.ts'
import { BEASTS, HOUNDS } from './beasts.ts'
import type { Clip } from './clip.ts'
import { BOSSES, FOES } from './foes.ts'
import { personClips } from './personClips.ts'

export const clipsOf = (name: string): Clip[] => {
  const manner = FOES[name] ?? BOSSES[name]
  if (manner) return personClips(manner)
  if (HOUNDS[name]) return houndClips(HOUNDS[name])
  return BEASTS[name] ? beastClips(BEASTS[name]) : []
}
