import { ball, box, corners, cyl, shift, spread, tube } from '../kit.ts'
import { limb, stone } from '../organic.ts'

const around = (count: number, turn = 0) =>
  Array.from({ length: count }, (_, i) => {
    const angle = (i * Math.PI * 2) / count + turn
    return [Math.cos(angle), Math.sin(angle)] as const
  })
const headOfDead = (x: number, y: number, z: number, size = 1) => [
  ball(x, y, z + 0.13 * size, 0.13 * size, 'cream', 7),
  box(x, y - 0.06 * size, z, 0.13 * size, 0.12 * size, 0.09 * size, 'cream'),
  ...spread([-0.05, 0.05], (off) => box(x + off * size, y - 0.115 * size, z + 0.11 * size, 0.045 * size, 0.03, 0.05 * size, 'black')),
]

export const chest = () => [
  box(0, 0, 0, 0.9, 0.56, 0.4, 'wood'),
  tube(0, 0, 0.4, 0.28, 0.9, 'wood', 'X', 12),
  ...spread([-0.36, 0, 0.36], (x) => [box(x, 0, 0, 0.09, 0.6, 0.41, 'iron'), tube(x, 0, 0.4, 0.3, 0.09, 'iron', 'X', 12)]),
  box(0, 0, 0.37, 0.94, 0.6, 0.05, 'gold'),
  box(0, -0.31, 0.27, 0.16, 0.05, 0.2, 'gold'),
  box(0, -0.34, 0.32, 0.035, 0.02, 0.08, 'black'),
]

// Gjallarbrú.
export const bridgePillar = () => [
  box(0, 0, 0, 1.1, 1.1, 0.35, 'stone_dark', [0.85, 0.85]),
  box(0, 0, 0.35, 0.72, 0.72, 1.5, 'stone', [0.88, 0.88]),
  box(0, 0, 1.85, 0.86, 0.86, 0.16, 'gold'),
  box(0, 0, 2.01, 0.7, 0.7, 0.3, 'gold', [0.05, 0.05]),
  ...spread([0.75, 1.1, 1.45], (z, i) => box(i % 2 ? 0.06 : -0.06, -0.35, z, 0.06, 0.04, 0.24, 'glass')),
]
export const chainCoil = () => [
  ...spread([0, 1, 2], (i) => cyl(i % 2 ? 0.02 : -0.02, 0, i * 0.15, 0.29 - i * 0.02, 0.13, i % 2 ? 'steel' : 'iron', 10)),
  cyl(0, 0, 0.44, 0.13, 0.015, 'black', 8),
  ...spread(around(7), ([x, y]) => box(x * 0.2, y * 0.2, 0.42, 0.1, 0.1, 0.07, 'steel')),
]

// Náströnd.
export const boneHeap = () => [
  stone([0, 0.03, 0.1], [0.52, 0.46, 0.34], 'khaki', 31),
  ...headOfDead(-0.12, -0.14, 0.34),
  ...headOfDead(0.26, 0.06, 0.26, 0.85),
  ...headOfDead(-0.3, -0.36, 0, 0.8),
  ...spread([[-0.5, 0.2, 0.2, 0.3, 0.4, 0.42], [0.1, -0.45, 0.06, 0.52, 0.0, 0.36], [-0.45, -0.1, 0.08, -0.1, 0.45, 0.4]] as const, ([ax, ay, az, bx, by, bz]) => [limb([[ax, ay, az, 0.03], [bx, by, bz, 0.03]], 'cream', 5), ball(ax, ay, az, 0.05, 'cream', 5), ball(bx, by, bz, 0.05, 'cream', 5)]), // biome-ignore format: a table
  ...spread([0, 1, 2], (i) => limb([[0.1 + i * 0.1, 0.3, 0.2, 0.025], [0.14 + i * 0.12, 0.26, 0.6, 0.022], [0.1 + i * 0.1, 0.02, 0.72, 0.004]], 'cream', 4)), // biome-ignore format: stations
]
export const serpentTotem = () => {
  const coil = Array.from({ length: 19 }, (_, i) => {
    const angle = i * 0.85
    const reach = 0.4 - i * 0.008
    return [Math.cos(angle) * reach, Math.sin(angle) * reach, 0.35 + i * 0.09, 0.1 - i * 0.001] as const
  })
  const [x, y, z] = coil[coil.length - 1]!
  return [
    box(0, 0, 0, 1.1, 1.1, 0.25, 'stone_dark', [0.85, 0.85]),
    cyl(0, 0, 0.25, 0.26, 1.85, 'wood_dark', 8, 0.2),
    limb(coil, 'leaf_dark', 6),
    limb([[x, y, z, 0.1], [x * 0.5, y * 0.5 - 0.2, 2.2, 0.13], [0, -0.45, 2.16, 0.12], [0, -0.61, 2.08, 0.04]], 'leaf_dark', 6), // biome-ignore format: stations
    ...spread([-0.08, 0.08], (side) => [box(side, -0.52, 2.22, 0.05, 0.06, 0.05, 'screen'), limb([[side * 0.6, -0.56, 2.06, 0.02], [side * 0.6, -0.58, 1.92, 0.002]], 'white', 4)]), // biome-ignore format: stations
  ]
}

// Naglfar.
export const keelRibs = () => [
  tube(0, 0, 0.13, 0.13, 1.9, 'wood_dark', 'X', 6),
  ...spread([-0.72, -0.24, 0.24, 0.72], (x, i) =>
    spread([-1, 1], (side) => {
      const top = i === 2 && side > 0 ? 0.6 : 1
      return limb([[x, 0, 0.18, 0.08], [x, side * 0.45, 0.28, 0.075], [x, side * 0.68, 0.68 * top, 0.06], [x, side * 0.7, 1.15 * top, 0.03]], 'wood', 5) // biome-ignore format: stations
    }),
  ),
  ...spread([-1, 1], (side) => box(0.1, side * 0.67, 0.55, 1.5, 0.05, 0.13, 'cream')),
]
export const rowingBench = () => [
  ...spread([-0.8, 0.8], (x) => box(x, 0, 0, 0.14, 0.8, 0.42, 'wood_dark', [1, 0.75])),
  box(0, 0, 0.42, 1.96, 0.5, 0.09, 'wood'),
  ...spread([-0.9, 0.9], (x) => box(x, 0, 0.41, 0.06, 0.54, 0.12, 'iron')),
  ...spread([-0.28, 0.32], (y, i) => [
    tube(0.05 * i, y, 0.58, 0.035, 1.7, 'wood_light', 'X', 6),
    box(0.78 * (i ? 1 : -1), y, 0.55, 0.34, 0.2, 0.05, 'wood_light'),
  ]),
  tube(-0.35, 0.4, 0.3, 0.3, 0.06, 'red', 'Y', 12),
  tube(-0.35, 0.43, 0.3, 0.09, 0.08, 'iron', 'Y', 8),
]

// The crags of the wind.
export const nest = () => [
  stone([0, 0, 0.1], [1.2, 0.98, 0.5], 'stone_dark', 41),
  ...spread(around(11), ([x, y], i) => {
    const [ax, ay] = [-y, x]
    const lift = 0.5 + (i % 3) * 0.09
    return [
      limb([[x * 0.92 - ax * 0.42, y * 0.72 - ay * 0.36, lift, 0.05], [x * 1.08, y * 0.84, lift + 0.12, 0.06], [x * 0.92 + ax * 0.42, y * 0.72 + ay * 0.36, lift + 0.05, 0.03]], i % 2 ? 'wood' : 'wood_dark', 5), // biome-ignore format: stations
      limb(
        [
          [x * 0.85, y * 0.66, 0.35, 0.05],
          [x * 1.08, y * 0.86, 0.95 + (i % 2) * 0.14, 0.008],
        ],
        'wood_light',
        4,
      ),
    ]
  }),
  cyl(0, 0, 0.5, 0.78, 0.06, 'khaki', 10, 0.7),
  ...spread([[-0.28, 0.05], [0.22, 0.2], [0.1, -0.26]] as const, ([x, y]) => [ball(x, y, 0.72, 0.2, 'glass', 8), ball(x, y, 0.8, 0.16, 'glass', 8)]), // biome-ignore format: a table
  ...headOfDead(0.55, -0.35, 0.55, 0.9),
]
export const featherCairn = () => [
  stone([0, 0, 0.14], [0.55, 0.5, 0.34], 'stone_dark', 51),
  stone([0.03, 0.02, 0.5], [0.4, 0.37, 0.24], 'stone', 52),
  stone([-0.02, 0, 0.8], [0.27, 0.26, 0.2], 'stone_dark', 53),
  ...spread([[-0.1, 0.05, -0.28, 'white'], [0.05, 0.08, 0.02, 'wood'], [0.12, 0, 0.3, 'white']] as const, ([x, y, lean, color]) => limb([[x, y, 0.85, 0.012], [x + lean * 0.5, y, 1.15, 0.06], [x + lean, y + 0.05, 1.5, 0.004]], color, 4)), // biome-ignore format: a table
]

// Gnipahellir.
export const stalagmites = () => [
  stone([0, 0, 0.08], [1.22, 0.96, 0.32], 'stone_dark', 61),
  ...spread([[-0.35, 0.1, 0.46, 2], [0.42, 0.26, 0.36, 1.45], [0.32, -0.42, 0.28, 0.95], [-0.8, -0.25, 0.24, 0.8], [-0.2, -0.58, 0.18, 0.5], [0.88, -0.05, 0.2, 0.62]] as const, ([x, y, r, h], i) => [cyl(x, y, 0.1, r, h * 0.45, i % 2 ? 'stone_dark' : 'stone', 7, r * 0.6), cyl(x, y, 0.1 + h * 0.45, r * 0.6, h * 0.55, i % 2 ? 'stone_dark' : 'stone', 7, 0.02)]), // biome-ignore format: a table
]
export const kennelPost = () => [
  cyl(0, 0, 0, 0.19, 0.22, 'stone_dark', 7, 0.15),
  cyl(0, 0, 0.2, 0.09, 1.9, 'wood_dark', 7, 0.075),
  ...spread([0.7, 1.35], (z) => cyl(0, 0, z, 0.115, 0.08, 'iron', 8)),
  ...headOfDead(0, -0.02, 2.05, 1.15),
  ...spread([0, 1, 2, 3, 4], (i) => box(0.02 * (i % 2), -0.14, 1.24 - i * 0.13, i % 2 ? 0.1 : 0.035, i % 2 ? 0.035 : 0.1, 0.15, 'steel')),
]

// The Iron Wood.
export const ironTree = () => [
  cyl(0, 0, 0, 0.21, 0.5, 'iron', 6, 0.13),
  limb([[0, 0, 0.45, 0.13], [0.05, 0.02, 1.4, 0.11], [-0.04, 0, 2.3, 0.08], [0.02, 0, 3.1, 0.01]], 'iron', 6), // biome-ignore format: stations
  ...spread(around(7, 0.4), ([x, y], i) => {
    const z = 1.25 + i * 0.22
    const reach = 0.85 - i * 0.07
    return [
      limb([[0, 0, z, 0.06], [x * reach * 0.6, y * reach * 0.6, z + 0.2, 0.04], [x * reach, y * reach, z + 0.55, 0.004]], 'iron', 4), // biome-ignore format: stations
      limb(
        [
          [x * reach * 0.6, y * reach * 0.6, z + 0.2, 0.03],
          [x * reach - y * 0.2, y * reach + x * 0.2, z + 0.25, 0.004],
        ],
        'copper',
        4,
      ),
    ]
  }),
]
export const ironStump = () => [
  cyl(0, 0, 0, 0.6, 0.18, 'iron', 9, 0.47),
  cyl(0, 0, 0.18, 0.47, 0.52, 'iron', 9, 0.44),
  cyl(0, 0, 0.7, 0.4, 0.02, 'copper', 9),
  cyl(0, 0, 0.71, 0.24, 0.02, 'iron', 9),
  ...spread(around(5, 0.3), ([x, y]) =>
    limb(
      [
        [x * 0.4, y * 0.4, 0.22, 0.12],
        [x * 0.62, y * 0.62, 0.05, 0.05],
      ],
      'iron',
      5,
    ),
  ),
  cyl(0.1, 0.05, 0.68, 0.03, 0.75, 'wood', 6),
  box(0.1, 0.05, 0.72, 0.07, 0.34, 0.2, 'steel', [0.6, 0.7]),
]

// The roots of Yggdrasil.
export const gnawedRoot = () => [
  limb([[-0.84, -0.42, 0.05, 0.24], [-0.5, -0.2, 0.42, 0.29], [0.05, 0.05, 0.62, 0.27], [0.52, 0.25, 0.36, 0.23], [0.86, 0.47, 0.05, 0.16]], 'wood', 8), // biome-ignore format: stations
  limb([[-0.35, -0.1, 0.45, 0.16], [-0.3, 0.4, 0.3, 0.12], [-0.55, 0.68, 0.02, 0.08]], 'wood_dark', 6), // biome-ignore format: stations
  limb([[0.2, 0.1, 0.5, 0.14], [0.45, -0.3, 0.35, 0.1], [0.4, -0.66, 0.02, 0.06]], 'wood_dark', 6), // biome-ignore format: stations
  ...spread([-0.14, 0, 0.14], (off) => box(0.02 + off, -0.14 + off * 0.4, 0.62, 0.06, 0.3, 0.26, 'wood_light', [0.6, 0.8])),
  ...spread([[-0.62, -0.2, 0.66], [0.5, 0.3, 0.58]] as const, ([x, y, z]) => ball(x, y, z, 0.13, 'leaf', 6)), // biome-ignore format: a table
]
export const amberKnot = () => [
  ball(0, 0, 0.45, 0.36, 'lamp', 7),
  ...spread(around(5), ([x, y], i) => limb([[x * 0.52, y * 0.47, 0, 0.12], [x * 0.46 - y * 0.12, y * 0.42 + x * 0.12, 0.45, 0.1], [x * 0.2 - y * 0.2, y * 0.2 + x * 0.2, 0.85 + (i % 2) * 0.1, 0.05]], i % 2 ? 'wood' : 'wood_dark', 6)), // biome-ignore format: stations
]

// The frozen sea.
export const iceShard = () => [
  stone([0, 0, 0.05], [1.22, 0.98, 0.3], 'snow', 71),
  ...spread([[-0.2, 0.05, 0.5, 2.1, 0.25, 0.1], [0.45, 0.2, 0.38, 1.5, 0.35, 0.15], [-0.72, -0.12, 0.32, 1.1, -0.3, -0.1], [0.25, -0.5, 0.28, 0.85, 0.1, -0.25], [0.88, -0.15, 0.2, 0.6, 0.18, -0.1]] as const, ([x, y, r, h, dx, dy], i) => ({ ...limb([[x, y, 0.02, r], [x + dx * 0.6, y + dy * 0.6, h * 0.7, r * 0.75], [x + dx, y + dy, h, 0.02]], i % 2 ? 'snow' : 'glass', 5), smooth: false })), // biome-ignore format: a table
]
export const frozenCask = () => [
  cyl(0, 0, 0, 0.25, 0.4, 'wood_dark', 10, 0.29),
  cyl(0, 0, 0.4, 0.29, 0.4, 'wood_dark', 10, 0.25),
  ...spread([0.1, 0.62], (z) => cyl(0, 0, z, 0.3, 0.06, 'iron', 10)),
  cyl(0, 0, 0.78, 0.28, 0.09, 'snow', 8, 0.18),
  ...spread(around(7), ([x, y], i) => limb([[x * 0.28, y * 0.28, 0.82, 0.05], [x * 0.31, y * 0.31, 0.5 - (i % 3) * 0.12, 0.004]], 'glass', 4)), // biome-ignore format: stations
]

// Éljúdnir.
export const hallPillar = () => [
  box(0, 0, 0, 1.1, 1.1, 0.2, 'black'),
  box(0, 0, 0.2, 0.92, 0.92, 0.14, 'gold', [0.85, 0.85]),
  cyl(0, 0, 0.34, 0.32, 2, 'black', 8, 0.28),
  ...spread([0.8, 1.9], (z) => cyl(0, 0, z, 0.34, 0.08, 'gold', 8)),
  box(0, 0, 2.34, 0.6, 0.6, 0.16, 'gold', [1.4, 1.4]),
  ...headOfDead(0, -0.33, 1.25, 1.2),
]
export const brazier = () => [
  ...corners(0.4, 0.4).map(([x, y]) => limb([[x, y, 0, 0.03], [x * 0.35, y * 0.35, 0.35, 0.028], [x * 0.95, y * 0.95, 0.66, 0.025]], 'black', 5)), // biome-ignore format: stations
  cyl(0, 0, 0.52, 0.16, 0.2, 'iron', 10, 0.3),
  cyl(0, 0, 0.7, 0.305, 0.05, 'gold', 10),
  ...shift(
    around(6).map(([x, y], i) => cyl(x * 0.14, y * 0.14, 0, 0.08, 0.26 + (i % 2) * 0.12, i % 2 ? 'alert' : 'orange', 4, 0.004)),
    0,
    0,
    0.74,
  ),
  cyl(0, 0, 0.74, 0.1, 0.52, 'lamp', 5, 0.004),
]
