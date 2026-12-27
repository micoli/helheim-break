import { hound, LIGHT } from '../hound.ts'
import { recolored } from '../kit.ts'
import type { Part } from '../mesh.ts'

// Keeps the bones, which the poses of a hound move all the same.
const without = (parts: readonly Part[], isGone: (bone: string) => boolean) =>
  parts.map((part) => (part.node && isGone(part.node.name) ? { ...part, faces: [] } : part))
const isChain = (bone: string) => bone.startsWith('chain')

export const garm = () => hound()
export const garmUnbound = () => recolored(without(hound(), isChain), { iron: 'alert', red: 'orange', steel: 'black', stone: 'orange' })
// As large as Garm, for the game to scale it down.
export const whelp = () =>
  recolored(
    without(hound(LIGHT), (bone) => isChain(bone) || bone === 'embers'),
    { black: 'stone_dark', iron: 'black', red: 'stone', steel: 'wood_dark', alert: 'orange' },
  )
