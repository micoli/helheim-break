import { box, cyl, spread, tube } from './kit.ts'
import { type Part, rotate } from './mesh.ts'

// Drawn hanging from the hand, then turned for the point to lean forwards.
const leaning = (parts: Part[], degrees: number) => parts.map((part) => rotate(part, -degrees, 'X'))

export const sword = () =>
  leaning(
    [
      cyl(0, 0, -0.08, 0.02, 0.2, 'wood_dark', 6),
      cyl(0, 0, 0.11, 0.032, 0.04, 'gold', 6),
      box(0, 0, -0.11, 0.05, 0.2, 0.035, 'gold'),
      box(0, 0, -0.85, 0.022, 0.085, 0.75, 'steel'),
      box(0, 0, -1, 0.022, 0.02, 0.15, 'steel', [1, 4]),
    ],
    55,
  )
// Held in both hands, the right one at the origin and the left one behind: the shaft to the front, the edge upwards.
export const axe = () => [
  tube(0, -0.2, 0, 0.024, 1.4, 'wood_dark', 'Y', 6),
  ...spread([0.42, 0.02], (y) => tube(0, y, 0, 0.032, 0.13, 'red', 'Y', 6)),
  tube(0, 0.5, 0, 0.034, 0.05, 'gold', 'Y', 6),
  box(0, -0.76, -0.1, 0.075, 0.15, 0.16, 'iron'),
  box(0, -0.76, 0.05, 0.05, 0.13, 0.2, 'steel', [0.7, 2.6]),
  box(0, -0.76, 0.25, 0.035, 0.34, 0.07, 'white', [0.15, 1.2]),
  ...spread([-0.67, -0.85], (y) => tube(0, y, 0, 0.036, 0.035, 'gold', 'Y', 6)),
]
export const machete = () =>
  leaning([cyl(0, 0, -0.06, 0.02, 0.14, 'black', 6), box(0, -0.01, -0.5, 0.018, 0.09, 0.44, 'iron', [1, 0.6])], 50)
export const maul = () =>
  leaning(
    [
      cyl(0, 0, -0.75, 0.028, 0.95, 'wood_dark', 6),
      box(0, 0, -0.92, 0.2, 0.42, 0.22, 'iron'),
      ...spread([-0.22, 0.22], (y) => box(0, y, -0.94, 0.23, 0.04, 0.26, 'steel')),
    ],
    55,
  )
