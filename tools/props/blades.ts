import { ball, box, type Color, cyl, spread, tube } from './kit.ts'
import { move, type Part, rotate } from './mesh.ts'
import { limb } from './organic.ts'

// Drawn hanging from the hand, then turned for the point to lean forwards.
const leaning = (parts: Part[], degrees: number) => parts.map((part) => rotate(part, -degrees, 'X'))

const shiftZ = (part: Part, z: number) => move(part, 0, 0, z)
// A leaf to the front, whose base is at `y`.
const point = (y: number, color: Color) =>
  [box(0, 0, 0, 0.026, 0.06, 0.12, color, [1, 2.2]), box(0, 0, 0.12, 0.026, 0.132, 0.3, color, [0.6, 0.08])].map((part) =>
    move(rotate(part, 90, 'X'), 0, y, 0),
  )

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

// One of the pair, the same for each hand.
export const daggers = () =>
  leaning(
    [
      cyl(0, 0, -0.06, 0.02, 0.15, 'navy', 6),
      cyl(0, 0, 0.08, 0.03, 0.035, 'gold', 6),
      box(0, 0, -0.085, 0.04, 0.13, 0.03, 'gold'),
      box(0, 0, -0.36, 0.022, 0.07, 0.28, 'steel'),
      box(0, 0, -0.48, 0.022, 0.012, 0.12, 'white', [1, 5.6]),
    ],
    50,
  )
// Held as the axe is.
export const spear = () => [
  tube(0, -0.35, 0, 0.022, 1.9, 'wood', 'Y', 6),
  ...spread([0.35, 0, -0.4], (y) => tube(0, y, 0, 0.03, 0.12, 'green', 'Y', 6)),
  tube(0, 0.62, 0, 0.032, 0.08, 'iron', 'Y', 6),
  tube(0, -1.3, 0, 0.036, 0.1, 'gold', 'Y', 6),
  ...point(-1.34, 'steel'),
]
export const runeStaff = () => [
  tube(0, -0.2, 0, 0.026, 1.5, 'wood_dark', 'Y', 6),
  ...spread([0.3, 0, -0.45], (y) => tube(0, y, 0, 0.034, 0.05, 'gold', 'Y', 6)),
  ...spread(
    [-1, 1],
    (side) =>
    limb([[0, -0.9, 0, 0.03], [0, -1.05, side * 0.13, 0.028], [0, -1.25, side * 0.12, 0.022], [0, -1.36, side * 0.03, 0.006]], 'wood', 5), // biome-ignore format: stations
  ),
  ball(0, -1.13, 0, 0.075, 'screen', 6),
  ...spread([-0.3, -0.6], (y) => box(0, y, 0.022, 0.012, 0.07, 0.01, 'screen')),
]
// Held by the grip, upright, the arrow to the front.
export const bow = () => [
  cyl(0, 0, -0.09, 0.026, 0.18, 'red', 6),
  ...spread([-1, 1], (side) => [
    limb([[0, 0, side * 0.08, 0.026], [0, -0.05, side * 0.3, 0.024], [0, 0.08, side * 0.56, 0.016], [0, 0.06, side * 0.68, 0.008]], 'wood_light', 5), // biome-ignore format: stations
    cyl(0, 0.07, side > 0 ? 0 : -0.62, 0.005, 0.62, 'cream', 4),
  ]),
  tube(0, -0.2, 0.02, 0.009, 0.7, 'wood', 'Y', 4),
  tube(0, -0.57, 0.02, 0.022, 0.07, 'steel', 'Y', 4),
  box(0, 0.12, 0, 0.008, 0.12, 0.05, 'white'),
]

// Those below hang from the right hand of an enemy.
export const blade = (color: Color, length = 0.6, broken = false) =>
  leaning(
    [
      cyl(0, 0, -0.06, 0.022, 0.16, 'wood_dark', 6),
      box(0, 0, -0.09, 0.05, 0.16, 0.035, 'iron'),
      box(0, 0, -0.09 - length, 0.022, 0.08, length, color),
      box(0, broken ? 0.02 : 0, -0.21 - length, 0.022, 0.015, 0.12, color, [1, broken ? 2.6 : 5.3]),
    ],
    50,
  )
export const claws = (color: Color) =>
  spread([-0.03, 0, 0.03], (x) => limb([[x, -0.02, -0.02, 0.014], [x, -0.07, -0.14, 0.012], [x, -0.03, -0.27, 0.002]], color, 4)) // biome-ignore format: stations
export const club = (shaft: Color, head: Color, teeth: Color) =>
  leaning(
    [
      cyl(0, 0, -0.95, 0.12, 0.5, head, 7, 0.07),
      cyl(0, 0, -0.5, 0.035, 0.7, shaft, 6),
      ...spread([0, 1, 2, 3], (i) => {
        const angle = (i * Math.PI) / 2
        const [x, y] = [Math.cos(angle), Math.sin(angle)]
        return limb([[x * 0.08, y * 0.08, -0.8 + (i % 2) * 0.14, 0.035], [x * 0.22, y * 0.22, -0.84 + (i % 2) * 0.14, 0.004]], teeth, 4) // biome-ignore format: stations
      }),
    ],
    55,
  )
export const hammer = (shaft: Color, head: Color, rim: Color, size = 1) =>
  leaning(
    [
      cyl(0, 0, -0.75, 0.028, 0.95, shaft, 6),
      box(0, 0, -0.95, 0.22 * size, 0.44 * size, 0.24 * size, head),
      ...spread([-0.23, 0.23], (y) => box(0, y * size, -0.97, 0.26 * size, 0.05, 0.28 * size, rim)),
    ],
    55,
  )
export const pickaxe = () =>
  leaning(
    [
      cyl(0, 0, -0.8, 0.03, 1, 'wood_dark', 6),
      box(0, 0, -0.87, 0.09, 0.14, 0.12, 'iron'),
      ...spread([-1, 1], (side) => limb([[0, side * 0.05, -0.81, 0.05], [0, side * 0.26, -0.78, 0.035], [0, side * 0.45, -0.68, 0.004]], 'steel', 5)), // biome-ignore format: stations
    ],
    55,
  )
export const oar = () =>
  leaning(
    [
      cyl(0, 0, -0.95, 0.03, 1.35, 'wood', 6),
      box(0, 0, -1.4, 0.05, 0.22, 0.5, 'wood_light', [1, 0.6]),
      cyl(0, 0, -0.98, 0.04, 0.05, 'red', 6),
    ],
    60,
  )
export const doubleAxe = (shaft: Color, head: Color, edge: Color) =>
  leaning(
    [
      cyl(0, 0, -0.95, 0.03, 1.15, shaft, 6),
      box(0, 0, -0.93, 0.09, 0.12, 0.22, head),
      ...spread([-1, 1], (side) =>
        [box(0, 0, 0.05, 0.045, 0.16, 0.16, head, [0.8, 2.2]), box(0, 0, 0.21, 0.035, 0.36, 0.06, edge, [0.2, 1.15])].map((part) =>
          shiftZ(rotate(part, side * 90, 'X'), -0.82),
        ),
      ),
    ],
    55,
  )
export const longSpear = (shaft: Color, head: Color, edge: Color) =>
  leaning(
    [
      cyl(0, 0, -1.05, 0.024, 1.85, shaft, 6),
      cyl(0, 0, -1.09, 0.04, 0.09, head, 6),
      box(0, 0, -1.3, 0.03, 0.17, 0.21, edge, [1, 0.35]),
      box(0, 0, -1.58, 0.03, 0.012, 0.28, edge, [1, 14]),
      cyl(0, 0, 0.8, 0.034, 0.08, head, 6),
    ],
    68,
  )
export const staffOf = (shaft: Color, top: Part[]) => [cyl(0, 0, -0.72, 0.024, 1.5, shaft, 6), ...top.map((part) => shiftZ(part, 0.78))]
