import type { WeaponName } from '../shared/world/weapons.ts'

interface BlowLook {
  gesture: 'slash' | 'smash'
  // From left to right.
  mirrored: boolean
  // The mark left in the air, from this share of the reach outwards.
  trail: { inner: number; color: number; lasts: number }
  shake: number
}

// How a weapon is held and what its blows look like. Its model is named after it.
interface Arm {
  held: 'blade' | 'axe'
  blows: readonly BlowLook[]
}

const slash = { gesture: 'slash', mirrored: false, trail: { inner: 0.55, color: 0xd8ecff, lasts: 0.18 }, shake: 0 } as const

export const ARMS: Record<WeaponName, Arm> = {
  sword: {
    held: 'blade',
    blows: [slash, { ...slash, mirrored: true }, { ...slash, gesture: 'smash', trail: { ...slash.trail, color: 0xffe08a } }],
  },
  axe: {
    held: 'axe',
    blows: [
      { ...slash, trail: { inner: 0.62, color: 0xffc9a0, lasts: 0.26 }, shake: 0.06 },
      { gesture: 'smash', mirrored: false, trail: { inner: 0.35, color: 0xffb04a, lasts: 0.32 }, shake: 0.2 },
    ],
  },
}
