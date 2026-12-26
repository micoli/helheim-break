import { box, corners, cyl, shift, spread, tube } from '../kit.ts'
import { boulderOf, rockOf } from '../stones.ts'

const planks = (w: number, d: number, h: number) => [
  box(0, 0, 0, w, d, h, 'wood'),
  ...corners(w - 0.08, d - 0.08).map(([x, y]) => box(x, y, 0, 0.1, 0.1, h + 0.01, 'wood_dark')),
  ...spread([-1, 1], (side) => [
    box(0, (side * d) / 2, h - 0.12, w, 0.03, 0.1, 'wood_dark'),
    box(0, (side * d) / 2, 0.02, w, 0.03, 0.1, 'wood_dark'),
    box((side * w) / 2, 0, h - 0.12, 0.03, d, 0.1, 'wood_dark'),
  ]),
]
const drum = (x: number, y: number, color: 'olive' | 'blue' | 'red' | 'iron') => [
  cyl(x, y, 0, 0.29, 0.88, color, 12),
  ...spread([0.02, 0.29, 0.58, 0.81], (z) => cyl(x, y, z, 0.31, 0.04, 'iron', 12)),
]

export const crate = () => planks(0.96, 0.96, 0.85)
export const crateLong = () => planks(1.96, 0.96, 0.85)
export const crateStack = () => [
  ...planks(1.9, 0.96, 0.85),
  ...shift(planks(0.9, 0.9, 0.8), -0.4, 0, 0.86),
  ...shift(planks(0.6, 0.6, 0.5), 0.5, 0, 0.86),
]
export const barrels = () => [...drum(-0.31, 0.02, 'olive'), ...drum(0.31, -0.02, 'olive')]
export const barrel = () => drum(0, 0, 'blue')
export const sacks = () =>
  spread(
    [
      [-0.45, 0, 0],
      [0.45, 0, 0],
      [0, 0, 0.27],
    ] as const,
    ([x, y, z]) => [box(x, y, z, 0.86, 0.6, 0.14, 'khaki', [1.04, 1.04]), box(x, y, z + 0.14, 0.89, 0.62, 0.13, 'khaki', [0.85, 0.8])],
  )
export const rock = () => rockOf(0)
export const bigRock = () => boulderOf(0)
export const logs = () => [
  ...spread([-0.5, 0, 0.5], (y) => tube(0, y, 0.25, 0.25, 1.9, 'wood_dark', 'X', 8)),
  ...spread([-0.25, 0.25], (y) => tube(0, y, 0.67, 0.25, 1.9, 'wood', 'X', 8)),
]
export const lamppost = () => [
  cyl(0, 0, 0, 0.14, 0.3, 'iron', 8),
  cyl(0, 0, 0.3, 0.05, 2.9, 'iron', 6),
  box(0, -0.3, 3.15, 0.08, 0.7, 0.06, 'iron'),
  box(0, -0.55, 3.05, 0.26, 0.4, 0.1, 'lamp'),
]
export const well = () => [
  cyl(0, 0, 0, 0.62, 0.75, 'stone', 10),
  cyl(0, 0, 0.75, 0.66, 0.08, 'stone_dark', 10),
  cyl(0, 0, 0.84, 0.45, 0.01, 'black', 10),
  ...spread([-0.5, 0.5], (x) => box(x, 0, 0.75, 0.1, 0.1, 1.2, 'wood_dark')),
  box(0, 0, 1.9, 1.3, 0.9, 0.35, 'red', [1, 0.1]),
]
export const statue = () => [
  box(0, 0, 0, 1.1, 1.1, 0.9, 'stone', [0.85, 0.85]),
  cyl(0, 0, 0.9, 0.2, 0.9, 'copper', 7, 0.28),
  box(0, 0, 1.8, 0.75, 0.32, 0.18, 'copper'),
  cyl(0, 0, 1.98, 0.14, 0.3, 'copper', 7),
  box(0.42, -0.25, 1.55, 0.13, 0.6, 0.13, 'copper'),
]
