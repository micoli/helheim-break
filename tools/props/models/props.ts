import { ball, box, type Color, corners, cyl, oval, shift, spread, tube } from '../kit.ts'
import type { Vec3 } from '../mesh.ts'
import { limb, stone } from '../organic.ts'
import { boulderOf, rockOf } from '../stones.ts'

const stroke = ([ax, ay, az]: Vec3, [bx, by, bz]: Vec3, radius: number, color: Color) =>
  limb([[ax, ay, az, radius], [bx, by, bz, radius]], color, 4) // biome-ignore format: stations

// Flat on top, unlike the chest that gives items.
const planks = (w: number, d: number, h: number) => [
  box(0, 0, 0, w - 0.06, d - 0.06, h - 0.07, 'wood'),
  box(0, 0, h - 0.07, w, d, 0.07, 'wood_dark'),
  ...corners(w - 0.1, d - 0.1).map(([x, y]) => box(x, y, 0, 0.12, 0.12, h - 0.06, 'wood_dark')),
  ...spread([-1, 1], (side) => [
    box(side * w * 0.28, 0, 0, 0.07, d + 0.02, h + 0.015, 'iron'),
    stroke([-w * 0.24, (side * d) / 2, 0.08], [w * 0.24, (side * d) / 2, h - 0.12], 0.028, 'wood_light'),
    stroke([w * 0.24, (side * d) / 2, 0.08], [-w * 0.24, (side * d) / 2, h - 0.12], 0.028, 'wood_light'),
  ]),
]
const cask = (x: number, y: number, color: Color) => [
  cyl(x, y, 0, 0.23, 0.42, color, 12, 0.285),
  cyl(x, y, 0.42, 0.285, 0.42, color, 12, 0.23),
  ...spread([0.08, 0.7], (z) => cyl(x, y, z, 0.262, 0.06, 'iron', 12)),
  ...spread([0.29, 0.5], (z) => cyl(x, y, z, 0.295, 0.05, 'iron', 12)),
  cyl(x, y, 0.84, 0.19, 0.01, 'wood_dark', 12),
]
// Lying along X, the head to the right.
const shrouded = (x: number, y: number, z: number, length: number, color: Color) => {
  const at = (share: number) => x + (share - 0.5) * length
  return [
    limb([[at(0.02), y, z + 0.17, 0.05], [at(0.05), y, z + 0.11, 0.09], [at(0.14), y, z + 0.08, 0.075], [at(0.48), y, z + 0.11, 0.125], [at(0.6), y, z + 0.12, 0.12], [at(0.76), y, z + 0.13, 0.165], [at(0.82), y, z + 0.12, 0.06]], color, 8), // biome-ignore format: stations
    ball(at(0.91), y, z + 0.13, 0.115, color, 8),
    // Arms crossed under the cloth.
    limb([[at(0.7), y - 0.13, z + 0.2, 0.035], [at(0.6), y, z + 0.25, 0.045], [at(0.7), y + 0.13, z + 0.2, 0.035]], color, 5), // biome-ignore format: stations
    ...spread([[0.16, 0.08, 0.085], [0.45, 0.11, 0.128]] as const, ([share, up, r]) => tube(at(share), y, z + up, r, 0.035, 'wood_dark', 'X', 8)), // biome-ignore format: a table
  ]
}

export const crate = () => planks(0.96, 0.96, 0.85)
export const crateLong = () => planks(1.96, 0.96, 0.85)
export const crateStack = () => [
  ...planks(1.9, 0.96, 0.85),
  ...shift(planks(0.9, 0.86, 0.72), -0.42, 0, 0.86),
  // Furs rolled up, under a shield.
  ...spread([-0.2, 0.2], (y) => [tube(0.5, y, 1.04, 0.18, 0.66, 'khaki', 'X', 8), tube(0.5, y, 1.04, 0.19, 0.06, 'wood_dark', 'X', 8)]),
  cyl(0.5, 0, 1.22, 0.36, 0.05, 'red', 12),
  cyl(0.5, 0, 1.21, 0.39, 0.03, 'iron', 12),
  cyl(0.5, 0, 1.26, 0.1, 0.07, 'iron', 8, 0.05),
]
export const barrels = () => [...cask(-0.31, 0, 'wood'), ...cask(0.31, 0, 'wood_dark')]
export const barrel = () => cask(0, 0, 'wood')
export const sacks = () => [
  ...shrouded(0, -0.155, 0, 1.8, 'stone'),
  ...shrouded(0, 0.155, 0, 1.75, 'sand'),
  ...shrouded(0.05, 0, 0.24, 1.65, 'cream'),
]
export const rock = () => rockOf(0)
export const bigRock = () => boulderOf(0)
export const logs = () => [
  ...spread([-0.55, 0, 0.55], (y) => tube(0, y, 0.14, 0.14, 1.9, 'wood_dark', 'X', 7)),
  ...spread([-0.7, -0.25, 0.25, 0.7], (x) => tube(x, 0, 0.39, 0.13, 1.46, 'wood', 'Y', 7)),
  ...spread([-0.42, 0, 0.42], (y) => tube(0, y, 0.62, 0.12, 1.7, 'wood_dark', 'X', 7)),
  box(0, 0, 0.71, 1.6, 0.8, 0.07, 'khaki', [0.95, 0.85]),
  ...shrouded(0, 0, 0.77, 1.5, 'cream'),
  // The shield of the dead, on their lap.
  cyl(-0.12, 0, 1.03, 0.2, 0.04, 'blue', 12),
  cyl(-0.12, 0, 1.02, 0.23, 0.03, 'gold', 12),
  cyl(-0.12, 0, 1.07, 0.07, 0.05, 'gold', 8, 0.04),
]
export const lamppost = () => [
  ...spread([[0.13, 0.05], [-0.1, 0.1], [-0.03, -0.13]] as const, ([x, y], i) => stone([x, y, 0.04], [0.13, 0.12, 0.16], 'stone_dark', 81 + i)), // biome-ignore format: a table
  cyl(0, 0, 0, 0.1, 2.35, 'wood_dark', 7, 0.075),
  ...spread([0.7, 1.25, 1.8], (z) => cyl(0, 0, z, 0.115, 0.07, 'wood_light', 7)),
  // The head of a dragon, from whose jaw the lantern hangs.
  limb([[0, 0, 2.28, 0.085], [0, 0.05, 2.55, 0.095], [0, -0.1, 2.76, 0.105], [0, -0.32, 2.74, 0.09], [0, -0.58, 2.66, 0.03]], 'wood_dark', 6), // biome-ignore format: stations
  ...spread([-1, 1], (side) => [
    limb([[side * 0.06, -0.08, 2.82, 0.035], [side * 0.12, 0.12, 2.96, 0.025], [side * 0.1, 0.24, 3.08, 0.004]], 'wood_light', 4), // biome-ignore format: stations
    box(side * 0.085, -0.26, 2.77, 0.03, 0.05, 0.04, 'lamp'),
  ]),
  cyl(0, -0.5, 2.36, 0.012, 0.32, 'iron', 4),
  cyl(0, -0.5, 2.24, 0.17, 0.13, 'iron', 6, 0.03),
  cyl(0, -0.5, 1.95, 0.1, 0.29, 'lamp', 6),
  ...corners(0.2, 0.2).map(([x, y]) => box(x, y - 0.5, 1.93, 0.025, 0.025, 0.32, 'iron')),
  cyl(0, -0.5, 1.89, 0.15, 0.06, 'iron', 6),
]
export const well = () => [
  cyl(0, 0, 0, 0.62, 0.7, 'stone', 10, 0.58),
  ...spread([0.2, 0.45], (z) => cyl(0, 0, z, 0.612, 0.025, 'stone_dark', 10)),
  cyl(0, 0, 0.7, 0.64, 0.1, 'stone_dark', 10),
  cyl(0, 0, 0.8, 0.46, 0.01, 'black', 10),
  // Gables whose boards cross at the top.
  ...spread([-0.52, 0.52], (x) =>
    spread(
      [-1, 1],
      (side) =>
      limb([[x, side * 0.5, 0.72, 0.055], [x, 0, 1.72, 0.05], [x, side * -0.2, 2.1, 0.045], [x, side * -0.34, 2.16, 0.008]], side > 0 ? 'wood' : 'wood_dark', 5), // biome-ignore format: stations
    ),
  ),
  tube(0, 0, 1.66, 0.06, 1.24, 'wood_dark', 'X', 6),
  tube(0, 0, 1.66, 0.09, 0.26, 'khaki', 'X', 8),
  cyl(0, 0, 1.2, 0.012, 0.42, 'khaki', 4),
  cyl(0, 0, 0.96, 0.11, 0.24, 'wood', 8, 0.14),
  cyl(0, 0, 1.13, 0.142, 0.04, 'iron', 8),
]
export const statue = () => [
  ...spread([[0.36, -0.34, 0.2], [-0.4, -0.28, 0.17], [0.32, 0.36, 0.18], [-0.34, 0.36, 0.2]] as const, ([x, y, r], i) => stone([x, y, 0.03], [r, r, r], 'stone_dark', 91 + i)), // biome-ignore format: a table
  oval(0, 0, 0, 0.5, 0.26, 1.25, 'stone', 0.92, 8),
  oval(0, 0, 1.25, 0.46, 0.24, 0.6, 'stone', 0.72, 8),
  oval(0, 0, 1.85, 0.331, 0.173, 0.25, 'stone', 0.35, 8),
  ...spread([-1, 1], (face) => {
    const at = (x: number, z: number): Vec3 => [x, face * (z > 1.25 ? 0.215 : 0.232), z]
    const runes = [
      [[-0.07, 1.42], [-0.07, 1.74]], [[0.07, 1.42], [0.07, 1.74]], [[-0.07, 1.63], [0.07, 1.53]],
      [[0, 0.98], [0, 1.3]], [[0, 1.3], [0.1, 1.2]], [[0, 1.3], [-0.1, 1.2]],
      [[-0.05, 0.54], [-0.05, 0.86]], [[-0.05, 0.84], [0.08, 0.76]], [[0.08, 0.76], [-0.05, 0.68]],
    ] as const // biome-ignore format: a table
    return runes.map(([[ax, az], [bx, bz]]) => stroke(at(ax, az), at(bx, bz), 0.024, 'screen'))
  }),
  // Offerings.
  ball(0.16, -0.42, 0.07, 0.08, 'cream', 6),
  cyl(-0.12, -0.44, 0, 0.09, 0.07, 'gold', 8, 0.12),
]
