import { ball, box, type Color, oval, spread, tube } from './kit.ts'
import { rotate, type Vec3 } from './mesh.ts'
import { limb } from './organic.ts'

// Hats are drawn above 1.42, and everything else on the trunk.
export const helmet = (color: Color) => [
  oval(0, 0, 1.55, 0.175, 0.19, 0.03, color, 0.92, 12),
  oval(0, 0, 1.58, 0.158, 0.17, 0.08, color, 0.92, 12),
  oval(0, 0, 1.66, 0.145, 0.156, 0.055, color, 0.5, 12),
]
export const pouches = (color: Color) => [
  ...spread([-0.13, 0.13], (x) => box(x, -0.15, 0.84, 0.13, 0.07, 0.14, color)),
  box(0, 0.19, 0.88, 0.3, 0.13, 0.32, color),
]
export const mask = (color: Color) => oval(0, -0.005, 1.35, 0.1, 0.108, 0.115, color, 1.22)
export const plateCarrier = (color: Color, pouch: Color) => [
  box(0, 0, 0.98, 0.42, 0.34, 0.3, color),
  box(0, -0.155, 1.24, 0.26, 0.05, 0.12, color),
  box(0, 0.15, 1.24, 0.28, 0.05, 0.12, color),
  ...spread([-0.13, 0, 0.13], (x) => box(x, -0.19, 0.98, 0.1, 0.06, 0.15, pouch)),
  box(0.12, -0.18, 1.2, 0.06, 0.04, 0.12, 'black'),
]
// Leaves the face out.
export const hood = (color: Color, peak = 0.12) => [
  oval(0, 0.04, 1.33, 0.155, 0.135, 0.24, color, 0.98, 8),
  oval(0, 0.005, 1.565, 0.158, 0.172, 0.12, color, 0.5, 8),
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
  box(0, -0.105, 1.46 - length, 0.07, 0.05, length, color, [2.5, 1.7]),
  box(0, -0.125, 1.465, 0.15, 0.04, 0.035, color, [0.7, 0.8]),
]
export const eyes = (color: Color) => spread([-0.045, 0.045], (x) => box(x, -0.126, 1.523, 0.04, 0.02, 0.026, color))

export const cloak = (color: Color, length = 0.85) => [
  box(0, 0.2, 1.38 - length, 0.52, 0.05, length, color, [0.8, 0.9]),
  oval(0, 0.015, 1.31, 0.225, 0.175, 0.085, color, 0.62, 8),
]
export const furCollar = (color: Color) => [
  oval(0, 0.01, 1.3, 0.25, 0.19, 0.07, color, 1.05, 8),
  oval(0, 0.01, 1.37, 0.26, 0.2, 0.06, color, 0.55, 8),
]
export const pads = (color: Color, size = 0.13) => spread([-0.25, 0.25], (x) => ball(x, 0, 1.36, size, color, 6))
export const spikes = (color: Color, from: readonly Vec3[], length: number) =>
  from.map(([x, y, z]) => limb([[x, y, z, 0.05], [x * 1.5, y + length * 0.5, z + length, 0.004]], color, 4)) // biome-ignore format: stations
export const robe = (color: Color, foot = 0.3, wide = 0.27) => oval(0, 0, foot, wide, wide * 0.88, 0.92 - foot, color, 0.62, 10)
export const rags = (color: Color, foot = 0.35, wide = 0.2) =>
  spread([0, 1, 2, 3, 4, 5, 6], (i) => {
    const angle = (i * Math.PI * 2) / 7
    return box(Math.cos(angle) * wide, Math.sin(angle) * wide * 0.8, foot - (i % 3) * 0.06, 0.05, 0.05, 0.9 - foot, color, [3.2, 2.4])
  })

// Strapped on the forearm, facing out.
export const roundShield = (color: Color, rim: Color, radius = 0.42) =>
  [
    tube(0.08, 0, 0.12, radius, 0.05, color, 'X', 10),
    tube(0.07, 0, 0.12, radius + 0.03, 0.03, rim, 'X', 10),
    tube(0.12, 0, 0.12, 0.1, 0.07, rim, 'X', 8),
    ...spread([-1, 1], (side) => box(0.11, side * radius * 0.52, 0.12 - 0.05, 0.02, radius * 0.7, 0.1, rim)),
  ].map((part) => rotate(part, -30, 'Z'))
