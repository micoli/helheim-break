import { box, type Color, spread, tube } from './kit.ts'
import type { Part } from './mesh.ts'
import { limb } from './organic.ts'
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

export const crossbow = (stock: Color, prod: Color, bolt: Color, width = 0.36): Part[] => [
  box(0, 0.16, WAIST - 0.04, 0.05, 0.22, 0.1, stock, [0.9, 1]),
  box(0, -0.2, WAIST, 0.055, 0.56, 0.055, stock),
  box(0, -0.06, WAIST - 0.09, 0.03, 0.04, 0.1, 'iron'),
  ...spread([-1, 1], (side) => [
    limb([[0, -0.44, WAIST + 0.03, 0.03], [side * width * 0.6, -0.42, WAIST + 0.03, 0.024], [side * width, -0.28, WAIST + 0.03, 0.01]], prod, 5), // biome-ignore format: stations
    limb(
      [
        [side * width, -0.28, WAIST + 0.04, 0.006],
        [0, -0.05, WAIST + 0.065, 0.006],
      ],
      'cream',
      3,
    ),
  ]),
  tube(0, -0.3, WAIST + 0.07, 0.012, 0.5, 'wood_light', 'Y', 4),
  tube(0, -0.58, WAIST + 0.07, 0.028, 0.09, bolt, 'Y', 4),
]
