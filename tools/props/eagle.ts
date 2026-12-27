import { spike } from './beast.ts'
import { ball, box, type Color, jointed, sheet, spread } from './kit.ts'
import type { Part, Vec3 } from './mesh.ts'
import { flowing, limb } from './organic.ts'

const flesh = (stations: Parameters<typeof limb>[0], color: Color, sides = 12): Part => limb(flowing(stations), color, sides)

// A long feather, wider near its end.
const quill = (from: Vec3, to: Vec3, width: number, color: Color): Part => {
  const along = (share: number, off: number): Vec3 => [
    from[0] + (to[0] - from[0]) * share + off,
    from[1] + (to[1] - from[1]) * share,
    from[2] + (to[2] - from[2]) * share,
  ]
  return sheet([along(0, -width * 0.4), along(0.75, -width * 0.6), along(1, 0), along(0.75, width * 0.6), along(0, width * 0.4)], color)
}

const body = (): Part[] => [
  flesh([[0, 0.85, 1.25, 0.12], [0, 0.55, 1.35, 0.4], [0, 0.05, 1.55, 0.55], [0, -0.35, 1.85, 0.46], [0, -0.45, 2.15, 0.3]], 'wood_dark'), // biome-ignore format: stations
  ...spread([0, 1, 2], (row) =>
    spread([-1, 0, 1], (column) =>
      spike(column * 0.24, 1.86 - row * 0.24, 0.6 - row * 0.12 - Math.abs(column) * 0.08, 0.13, 0.3, 160, row % 2 ? 'wood' : 'stone_dark'),
    ),
  ),
  // The skulls of those he swallowed.
  ...spread([-0.3, -0.1, 0.1, 0.3], (x) => [
    ball(x, -0.78 + Math.abs(x) * 0.5, 2.02 + Math.abs(x) * 0.4, 0.09, 'cream', 6),
    box(x, -0.83 + Math.abs(x) * 0.5, 1.91 + Math.abs(x) * 0.4, 0.09, 0.08, 0.06, 'cream'),
  ]),
]
const neck = (): Part[] => [
  flesh([[0, -0.4, 2.05, 0.34], [0, -0.52, 2.4, 0.25], [0, -0.6, 2.62, 0.22]], 'cream'), // biome-ignore format: stations
  ...spread([-0.18, 0, 0.18], (x) => spike(x, 2.3, 0.28, 0.1, 0.32, 150, 'cream')),
]
const head = (): Part[] => [
  flesh([[0, -0.42, 2.7, 0.18], [0, -0.62, 2.76, 0.26], [0, -0.86, 2.72, 0.18]], 'cream', 10), // biome-ignore format: stations
  flesh([[0, -0.84, 2.74, 0.14], [0, -1.08, 2.76, 0.11], [0, -1.28, 2.64, 0.06], [0, -1.32, 2.48, 0.005]], 'yellow', 8), // biome-ignore format: stations
  ...spread([-1, 1], (side) => [
    spike(side * 0.19, 2.76, 0.78, 0.05, 0.06, 0, 'alert'),
    box(side * 0.17, -0.8, 2.84, 0.1, 0.24, 0.04, 'wood_dark'),
    limb(
      [
        [side * 0.12, -0.5, 2.92, 0.06],
        [side * 0.2, -0.24, 3.12, 0.004],
      ],
      'white',
      4,
    ),
  ]),
  limb(
    [
      [0, -0.5, 2.96, 0.07],
      [0, -0.18, 3.2, 0.004],
    ],
    'white',
    4,
  ),
]
const beak = (): Part[] => [flesh([[0, -0.82, 2.62, 0.1], [0, -1.08, 2.58, 0.07], [0, -1.2, 2.55, 0.01]], 'orange', 8)] // biome-ignore format: stations

const upperWing = (side: -1 | 1): Part[] => [
  flesh([[side * 0.35, -0.2, 1.95, 0.2], [side * 0.9, -0.1, 2.35, 0.16], [side * 1.5, 0, 2.55, 0.11]], 'wood_dark', 9), // biome-ignore format: stations
  ...spread([0, 1, 2, 3], (i) => {
    const x = side * (0.55 + i * 0.27)
    return [
      quill([x, 0.05, 2.1 + i * 0.12], [x + side * 0.1, 0.45, 0.95 + i * 0.12], 0.34, i % 2 ? 'wood' : 'wood_dark'),
      quill([x, -0.06, 2.12 + i * 0.12], [x + side * 0.06, 0.1, 1.6 + i * 0.12], 0.32, 'stone_dark'),
    ]
  }),
]
const lowerWing = (side: -1 | 1): Part[] => [
  flesh([[side * 1.45, 0, 2.55, 0.12], [side * 1.95, 0.08, 2.75, 0.09], [side * 2.3, 0.15, 2.8, 0.04]], 'wood_dark', 9), // biome-ignore format: stations
  ...spread([0, 1, 2, 3, 4], (i) => {
    const x = side * (1.55 + i * 0.18)
    return quill([x, 0.08, 2.56 + i * 0.05], [x + side * (0.15 + i * 0.22), 0.4, 1.3 + i * 0.3], 0.32, i % 2 ? 'wood' : 'wood_dark')
  }),
  ...spread([0, 1, 2], (i) =>
    quill([side * (1.6 + i * 0.25), -0.04, 2.6 + i * 0.07], [side * (1.7 + i * 0.33), 0.12, 2.02 + i * 0.12], 0.3, 'stone_dark'),
  ),
]

const leg = (side: -1 | 1): Part[] => [
  flesh([[side * 0.26, 0.12, 1.5, 0.1], [side * 0.26, 0.12, 1.35, 0.23], [side * 0.29, 0.06, 1.08, 0.2], [side * 0.3, 0.02, 0.82, 0.08]], 'cream', 10), // biome-ignore format: stations
  limb([[side * 0.3, 0.02, 0.9, 0.07], [side * 0.3, 0.06, 0.16, 0.06]], 'yellow', 8), // biome-ignore format: stations
]
const talons = (side: -1 | 1): Part[] =>
  spread(
    [
      [-0.2, -0.32],
      [0, -0.4],
      [0.2, -0.32],
      [0, 0.26],
    ] as const,
    ([x, y]) => [
      // biome-ignore format: a table
      limb([[side * 0.3, 0.06, 0.16, 0.06], [side * 0.3 + x * 0.7, 0.06 + y * 0.7, 0.1, 0.05]], 'yellow', 5),
      limb(
        [
          [side * 0.3 + x * 0.7, 0.06 + y * 0.7, 0.1, 0.045],
          [side * 0.3 + x * 1.2, 0.06 + y * 1.25, 0.005, 0.004],
        ],
        'black',
        4,
      ),
    ],
  )

const tailFeather = (i: number): Part =>
  sheet(
    [
      [i * 0.06 - 0.08, 0.6, 1.3],
      [i * 0.2 - 0.14, 1.5, 0.86],
      [i * 0.24, 1.8 - Math.abs(i) * 0.1, 0.72],
      [i * 0.2 + 0.14, 1.5, 0.88],
      [i * 0.06 + 0.08, 0.6, 1.32],
    ],
    i % 2 ? 'wood' : 'white',
  )

// About 3.2 tall and 6 across, the wings half open.
export const eagle = (): Part[] => [
  ...jointed('body', [0, 0.05, 1.45], body()),
  ...jointed('neck', [0, -0.4, 2.05], neck(), 'body'),
  ...jointed('head', [0, -0.55, 2.65], head(), 'neck'),
  ...jointed('beak', [0, -0.8, 2.64], beak(), 'head'),
  ...jointed('tail', [0, 0.7, 1.3], spread([-2, -1, 0, 1, 2], tailFeather), 'body'),
  ...(
    [
      [-1, 'right'],
      [1, 'left'],
    ] as const
  ).flatMap(([side, name]) => [
    // biome-ignore format: a table
    ...jointed(`wing-${name}`, [side * 0.35, -0.2, 1.95], upperWing(side), 'body'),
    ...jointed(`wing-tip-${name}`, [side * 1.48, 0, 2.55], lowerWing(side), `wing-${name}`),
    ...jointed(`leg-${name}`, [side * 0.26, 0.12, 1.35], leg(side)),
    ...jointed(`talons-${name}`, [side * 0.3, 0.06, 0.16], talons(side), `leg-${name}`),
  ]),
]
