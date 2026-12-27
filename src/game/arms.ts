import type { WeaponName } from '../shared/world/weapons.ts'

interface BlowLook {
  gesture: 'slash' | 'smash' | 'thrust' | 'shoot'
  // From left to right.
  mirrored: boolean
  // The mark left in the air, from this share of the reach outwards. None for what is sent.
  trail: { inner: number; color: number; lasts: number } | null
  shake: number
}

// How a weapon is held and what its blows look like. Its model is named after it.
interface Arm {
  held: 'blade' | 'pair' | 'shaft' | 'bow'
  blows: readonly BlowLook[]
}

const slash = { gesture: 'slash', mirrored: false, trail: { inner: 0.55, color: 0xd8ecff, lasts: 0.18 }, shake: 0 } as const
const stab = { ...slash, trail: { inner: 0.45, color: 0xc8ffe0, lasts: 0.13 } } as const
const shot = { gesture: 'shoot', mirrored: false, trail: null, shake: 0 } as const
const thrust = { ...slash, gesture: 'thrust', trail: { inner: 0.4, color: 0xd9f2c4, lasts: 0.15 } } as const
const sweep = { ...slash, trail: { inner: 0.6, color: 0xb9a6ff, lasts: 0.22 } } as const

export const ARMS: Record<WeaponName, Arm> = {
  sword: {
    held: 'blade',
    blows: [slash, { ...slash, mirrored: true }, { ...slash, gesture: 'smash', trail: { ...slash.trail, color: 0xffe08a } }],
  },
  axe: {
    held: 'shaft',
    blows: [
      { ...slash, trail: { inner: 0.62, color: 0xffc9a0, lasts: 0.26 }, shake: 0.06 },
      { gesture: 'smash', mirrored: false, trail: { inner: 0.35, color: 0xffb04a, lasts: 0.32 }, shake: 0.2 },
    ],
  },
  daggers: {
    held: 'pair',
    blows: [stab, { ...stab, mirrored: true }, { ...stab, gesture: 'smash', trail: { ...stab.trail, color: 0xffe08a } }],
  },
  bow: { held: 'bow', blows: [shot, shot, { ...shot, shake: 0.06 }] },
  'rune-staff': {
    held: 'shaft',
    blows: [sweep, { ...sweep, mirrored: true }, { gesture: 'smash', mirrored: false, trail: null, shake: 0.08 }],
  },
  spear: { held: 'shaft', blows: [thrust, thrust, { ...thrust, trail: { ...thrust.trail, color: 0xffe08a }, shake: 0.06 }] },
}
