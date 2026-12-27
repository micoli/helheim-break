import { ball, box, type Color, oval, sheet, spread, tube } from './kit.ts'
import { type Part, rotate, type Vec3 } from './mesh.ts'
import { limb, loft, type Ring } from './organic.ts'

// Hats are drawn above 1.42, and everything else on the trunk.
export const helmet = (color: Color) => [
  oval(0, 0, 1.55, 0.175, 0.19, 0.03, color, 0.92, 14),
  loft([[1.57, 0.158, 0.172], [1.62, 0.154, 0.167], [1.67, 0.132, 0.143], [1.705, 0.09, 0.098], [1.722, 0.03, 0.033]], color, 14), // biome-ignore format: rings
]
export const pouches = (color: Color) => [
  ...spread([-0.13, 0.13], (x) => box(x, -0.15, 0.84, 0.13, 0.07, 0.14, color)),
  box(0, 0.19, 0.88, 0.3, 0.13, 0.32, color),
]
export const mask = (color: Color) =>
  loft([[1.35, 0.075, 0.085, 0, -0.012], [1.38, 0.104, 0.115, 0, -0.008], [1.43, 0.12, 0.13, 0, -0.005], [1.468, 0.122, 0.132, 0, -0.005]], color, 12) // biome-ignore format: rings
export const plateCarrier = (color: Color, pouch: Color) => [
  loft([[0.96, 0.19, 0.145], [0.985, 0.206, 0.158], [1.15, 0.208, 0.162], [1.27, 0.226, 0.172], [1.3, 0.21, 0.155]], color, 14), // biome-ignore format: rings
  box(0, -0.155, 1.24, 0.26, 0.05, 0.12, color),
  box(0, 0.15, 1.24, 0.28, 0.05, 0.12, color),
  ...spread([-0.13, 0, 0.13], (x) => box(x, -0.19, 0.98, 0.1, 0.06, 0.15, pouch)),
  box(0.12, -0.18, 1.2, 0.06, 0.04, 0.12, 'black'),
]
// Leaves the face out.
export const hood = (color: Color, peak = 0.12) => [
  loft([[1.32, 0.13, 0.11, 0, 0.045], [1.36, 0.158, 0.138, 0, 0.04], [1.46, 0.15, 0.132, 0, 0.04], [1.57, 0.152, 0.134, 0, 0.038]], color, 12), // biome-ignore format: rings
  loft([[1.555, 0.146, 0.16, 0, 0.005], [1.575, 0.158, 0.173, 0, 0.005], [1.62, 0.15, 0.163, 0, 0.007], [1.665, 0.112, 0.12, 0, 0.015], [1.69, 0.04, 0.045, 0, 0.025]], color, 12), // biome-ignore format: rings
  limb([[0, 0.06, 1.6, 0.1], [0, 0.16, 1.62, 0.06], [0, 0.16 + peak, 1.56, 0.01]], color, 6), // biome-ignore format: stations
]
export const hornedBy = (color: Color, out = 0.28, up = 0.2) =>
  spread(
    [-1, 1],
    (side) =>
    limb([[side * 0.12, 0, 1.6, 0.045], [side * out * 0.8, -0.01, 1.62, 0.036], [side * out, -0.03, 1.62 + up, 0.006]], color, 5), // biome-ignore format: stations
  )
export const antlers = (color: Color) =>
  spread([-1, 1], (side) => [
    limb([[side * 0.07, 0.02, 1.64, 0.026], [side * 0.2, 0.06, 1.84, 0.02], [side * 0.18, 0.02, 2.08, 0.005]], color, 4), // biome-ignore format: stations
    limb(
      [
        [side * 0.17, 0.05, 1.8, 0.018],
        [side * 0.32, -0.02, 1.95, 0.004],
      ],
      color,
      4,
    ),
    limb(
      [
        [side * 0.12, 0.04, 1.73, 0.018],
        [side * 0.13, -0.12, 1.86, 0.004],
      ],
      color,
      4,
    ),
  ])
export const beard = (color: Color, length = 0.2) => [
  loft([[1.46 - length, 0.018, 0.012, 0, -0.125], [1.46 - length * 0.55, 0.062, 0.036, 0, -0.118], [1.45, 0.098, 0.052, 0, -0.092], [1.485, 0.088, 0.04, 0, -0.088]], color), // biome-ignore format: rings
  box(0, -0.125, 1.465, 0.15, 0.04, 0.035, color, [0.7, 0.8]),
]
export const eyes = (color: Color) => spread([-0.045, 0.045], (x) => box(x, -0.126, 1.523, 0.04, 0.02, 0.026, color))

// Goes in and out all around, the more the lower.
const folded = (part: Part, folds: number, depth: number, [top, bottom]: readonly [number, number]): Part => ({
  ...part,
  vertices: part.vertices.map(([x, y, z]) => {
    const reach = 1 + depth * Math.cos(folds * Math.atan2(y, x)) * ((top - z) / (top - bottom))
    return [x * reach, y * reach, z]
  }),
})

const CAPE = { columns: 13, rows: 4, from: 0.6 }
// Hangs behind, around the back.
const cape = (color: Color, length: number): Part => {
  const { columns, rows, from } = CAPE
  const top = 1.385
  const vertices = Array.from({ length: columns * rows }, (_, i): Vec3 => {
    const [angle, down] = [from + ((Math.PI - from * 2) * (i % columns)) / (columns - 1), Math.floor(i / columns) / (rows - 1)]
    return [Math.cos(angle) * (0.24 + down * 0.1), Math.sin(angle) * (0.18 + down * 0.1), top - down * length]
  })
  const faces = Array.from({ length: (columns - 1) * (rows - 1) }, (_, i) => {
    const at = i + Math.floor(i / (columns - 1))
    return [at, at + columns, at + columns + 1, at + 1]
  })
  return folded({ ...sheet(vertices, color), faces, smooth: true }, 14, 0.05, [top, top - length])
}
export const cloak = (color: Color, length = 0.85) => [
  cape(color, length),
  loft([[1.29, 0.215, 0.165, 0, 0.015], [1.325, 0.232, 0.178, 0, 0.015], [1.37, 0.2, 0.155, 0, 0.015], [1.41, 0.125, 0.11, 0, 0.015], [1.425, 0.085, 0.085, 0, 0.012]], color, 14), // biome-ignore format: rings
]
export const furCollar = (color: Color) => [
  folded(loft([[1.285, 0.21, 0.155, 0, 0.01], [1.31, 0.262, 0.2, 0, 0.01], [1.36, 0.27, 0.208, 0, 0.01], [1.405, 0.215, 0.17, 0, 0.01], [1.43, 0.12, 0.11, 0, 0.01]], color, 22), 11, 0.09, [1.43, 1.285]), // biome-ignore format: rings
]
export const pads = (color: Color, size = 0.13) => spread([-0.25, 0.25], (x) => ball(x, 0, 1.36, size, color, 10))
export const spikes = (color: Color, from: readonly Vec3[], length: number) =>
  from.map(([x, y, z]) => limb([[x, y, z, 0.05], [x * 1.5, y + length * 0.5, z + length, 0.004]], color, 4)) // biome-ignore format: stations
const WAIST = 0.92
const FOLDS = { count: 7, depth: 0.07 }
// Open below, which would darken the hem.
const gown = (color: Color, rings: readonly Ring[], [foot, wide]: readonly [number, number]): Part => {
  const part = loft(
    rings.map(([z, reach]) => [z, wide * reach, wide * 0.88 * reach]),
    color,
    28,
  )
  return folded({ ...part, faces: part.faces.slice(0, -2) }, FOLDS.count, FOLDS.depth, [WAIST, foot])
}
type Fall = readonly [share: number, reach: number]
const GOWN: Fall[] = [[0, 1], [0.25, 0.9], [0.55, 0.79], [0.85, 0.68], [1, 0.62]] // biome-ignore format: a table
export const robe = (color: Color, foot = 0.3, wide = 0.27) =>
  gown(color, GOWN.map(([share, reach]): Ring => [foot + (WAIST - foot) * share, reach, reach]), [foot, wide]) // biome-ignore format: rings
// The band at the bottom of a robe.
export const hem = (color: Color, foot: number, wide: number, height = 0.06) => {
  const slope = (0.1 * height) / (0.25 * (WAIST - foot))
  return gown(color, [[foot, 1.02, 1.02], [foot + height, 1.02 - slope, 1.02 - slope]], [foot, wide]) // biome-ignore format: rings
}

const RAGS = { count: 7, top: 0.46, bottom: 0.13, rows: 4 }
// Torn strips around the hips, between which the legs show.
export const rags = (color: Color, foot = 0.35, wide = 0.2) =>
  spread(
    Array.from({ length: RAGS.count }, (_, i) => i),
    (i): Part => {
      const middle = (i * Math.PI * 2) / RAGS.count
      const end = foot - (i % 3) * 0.06
      const strip = Array.from({ length: RAGS.rows }, (_, row) => {
        const down = row / (RAGS.rows - 1)
        const half = RAGS.top + (RAGS.bottom - RAGS.top) * down
        const reach = wide * (0.93 + down * 0.22) + (i % 2) * 0.008
        return [-1, 0, 1].map((side): Vec3 => {
          const [angle, out] = [middle + side * half, reach + (side ? 0 : 0.012)]
          return [Math.cos(angle) * out, Math.sin(angle) * out * 0.84, 0.91 + (end - 0.91) * down + Math.abs(side) * down * 0.05]
        })
      }).flat()
      const faces = Array.from({ length: (RAGS.rows - 1) * 2 }, (_, k) => {
        const at = k + Math.floor(k / 2)
        return [at, at + 3, at + 4, at + 1]
      })
      return { ...sheet(strip, color), faces, smooth: true }
    },
  )

// Strapped on the forearm, facing out.
export const roundShield = (color: Color, rim: Color, radius = 0.42) =>
  [
    tube(0.08, 0, 0.12, radius, 0.05, color, 'X', 20),
    tube(0.07, 0, 0.12, radius + 0.03, 0.03, rim, 'X', 20),
    tube(0.12, 0, 0.12, 0.1, 0.07, rim, 'X', 12),
    ...spread([-1, 1], (side) => box(0.11, side * radius * 0.52, 0.12 - 0.05, 0.02, radius * 0.7, 0.1, rim)),
  ].map((part) => rotate(part, -30, 'Z'))
