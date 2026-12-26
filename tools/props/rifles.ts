import { box, tube } from './kit.ts'
import type { Part } from './mesh.ts'
import { WAIST } from './person.ts'

// All held at the grip, the barrel to the front.
export const boltRifle: Part[] = [
  box(0, 0.14, WAIST - 0.03, 0.045, 0.24, 0.1, 'wood_dark', [0.9, 1]),
  box(0, -0.06, WAIST - 0.01, 0.05, 0.22, 0.075, 'black'),
  box(0, -0.29, WAIST, 0.045, 0.26, 0.055, 'wood_dark'),
  tube(0, -0.42, WAIST + 0.045, 0.014, 0.42, 'black', 'Y', 6),
  box(0, -0.1, WAIST - 0.12, 0.035, 0.07, 0.12, 'black'),
  box(0, -0.6, WAIST + 0.05, 0.012, 0.02, 0.04, 'black'),
]
