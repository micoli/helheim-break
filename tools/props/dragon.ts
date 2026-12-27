import { spike } from './beast.ts'
import { type Color, jointed, sheet, spread } from './kit.ts'
import type { Part, Vec3 } from './mesh.ts'
import { flowing, limb } from './organic.ts'

type Station = readonly [side: number, ahead: number, up: number, radius: number]

const flesh = (stations: readonly Station[], color: Color, sides = 12): Part =>
  limb(
    flowing(stations).map(([side, ahead, up, radius]) => [side, -ahead, up, radius]),
    color,
    sides,
  )
const bone = (name: string, [side, ahead, up]: Station, parts: readonly Part[], parent?: string) =>
  jointed(name, [side, -ahead, up], parts, parent)

// biome-ignore-start format: tables of stations
const CHEST: Station[] = [
  [0, -0.7, 0.5, 0.42],
  [0, -0.2, 0.55, 0.52],
  [0, 0.35, 0.85, 0.5],
  [0, 0.6, 1.25, 0.38],
]
const NECK: Station[] = [
  [0, 0.55, 1.1, 0.4],
  [0, 0.72, 1.6, 0.32],
  [0, 0.7, 2.05, 0.27],
]
const NAPE: Station[] = [
  [0, 0.7, 2, 0.28],
  [0, 0.8, 2.4, 0.24],
  [0, 1.05, 2.68, 0.23],
]
const TAILS: Station[][] = [
  [
    [0, -0.6, 0.5, 0.43],
    [0.2, -1.1, 0.42, 0.4],
    [0.55, -1.5, 0.36, 0.35],
  ],
  [
    [0.5, -1.45, 0.36, 0.36],
    [0.75, -1.95, 0.32, 0.31],
    [0.55, -2.45, 0.28, 0.27],
  ],
  [
    [0.6, -2.4, 0.28, 0.28],
    [0.15, -2.8, 0.22, 0.2],
    [-0.35, -2.9, 0.16, 0.13],
    [-0.8, -2.7, 0.12, 0.02],
  ],
]
// biome-ignore-end format: tables of stations

const plates = (stations: readonly Station[], color: Color, size: number) =>
  stations
    .slice(0, -1)
    .map(([side, ahead, up, radius]) => spike(side, up + radius * 0.85, ahead - radius * 0.3, size * 0.4, size, 40, color))

const head = (): Part[] => [
  flesh([[0, 0.9, 2.68, 0.2], [0, 1.15, 2.72, 0.29], [0, 1.45, 2.66, 0.22], [0, 1.85, 2.58, 0.14], [0, 1.95, 2.55, 0.05]], 'leaf_dark', 10), // biome-ignore format: stations
  ...spread([-1, 1], (side) => [
    limb(flowing([[side * 0.18, -1.02, 2.86, 0.07], [side * 0.34, -0.72, 3.02, 0.05], [side * 0.36, -0.36, 3.24, 0.004]]), 'cream', 7), // biome-ignore format: stations
    limb(
      [
        [side * 0.24, -1.05, 2.68, 0.05],
        [side * 0.44, -0.82, 2.66, 0.004],
      ],
      'cream',
      4,
    ),
    spike(side * 0.22, 2.77, 1.36, 0.06, 0.07, 0, 'screen'),
    ...[1.42, 1.58, 1.76].map((ahead, i) => spike(side * (0.14 - i * 0.025), 2.53, ahead, 0.032, 0.18 - i * 0.02, 180, 'white')),
  ]),
]
const jaw = (): Part[] => [
  flesh([[0, 1.05, 2.5, 0.16], [0, 1.4, 2.4, 0.14], [0, 1.75, 2.36, 0.07]], 'olive_dark', 8), // biome-ignore format: stations
  flesh([[0, 1.2, 2.55, 0.05], [0, 1.6, 2.48, 0.05], [0, 1.95, 2.42, 0.02]], 'screen', 4), // biome-ignore format: stations
  ...spread([-1, 1], (side) => spike(side * 0.08, 2.42, 1.62, 0.028, 0.14, 0, 'white')),
]

const arm = (side: -1 | 1): Part[] => [
  limb(flowing([[side * 0.4, -0.3, 0.95, 0.16], [side * 0.72, -0.42, 0.62, 0.11], [side * 0.68, -0.85, 0.12, 0.08]]), 'leaf_dark', 9), // biome-ignore format: stations
  ...spread([-0.1, 0, 0.1], (off) => limb([[side * 0.68 + off * 0.5, -0.85, 0.12, 0.045], [side * 0.68 + off * 1.6, -1.12, 0.02, 0.004]], 'cream', 4)), // biome-ignore format: stations
]

const wing = (side: -1 | 1): Part[] => {
  const wrist: Vec3 = [side * 1.05, 0.35, 2.45]
  const root: Vec3 = [side * 0.3, 0.1, 1.05]
  const tips: Vec3[] = [[side * 2.3, 0.75, 2.5], [side * 2.2, 1.15, 1.5], [side * 1.6, 1.3, 0.8]] // biome-ignore format: a table
  const middle = ([ax, ay, az]: Vec3, [bx, by, bz]: Vec3): Vec3 => [
    (ax + bx + wrist[0]) / 3 + (ax + bx - 2 * wrist[0]) * 0.08,
    (ay + by + wrist[1]) / 3,
    (az + bz + wrist[2]) / 3,
  ]
  const back: Vec3 = [side * 0.3, 0.75, 0.9]
  return [
    limb(flowing([[...root, 0.11], [side * 0.7, 0.3, 1.8, 0.08], [...wrist, 0.07]]), 'leaf_dark', 8), // biome-ignore format: stations
    ...tips.map((tip) => limb([[...wrist, 0.05], [...tip, 0.008]], 'leaf_dark', 4)), // biome-ignore format: stations
    ...[...tips, back]
      .slice(1)
      .flatMap((tip, i) => [sheet([wrist, tips[i]!, middle(tips[i]!, tip)], 'olive'), sheet([wrist, middle(tips[i]!, tip), tip], 'olive')]),
    sheet([wrist, back, root], 'olive'),
    spike(wrist[0], wrist[2], -wrist[1], 0.05, 0.25, 0, 'cream'),
  ]
}

// About 3.2 tall, neck raised, and 5 from nose to tail.
export const dragon = (belly: readonly Part[] = []): Part[] => [
  ...bone('chest', CHEST[0]!, [
    flesh(CHEST, 'leaf_dark'),
    flesh(CHEST.map(([side, ahead, up, radius]) => [side, ahead + 0.1, up - 0.06, radius * 0.93]), 'khaki'), // biome-ignore format: a belly
    ...plates(CHEST, 'cream', 0.34),
    ...belly,
  ]),
  ...bone('neck', NECK[0]!, [flesh(NECK, 'leaf_dark'), flesh(NECK.map(([side, ahead, up, radius]) => [side, ahead + 0.08, up, radius * 0.88]), 'khaki'), ...plates(NECK, 'cream', 0.3)], 'chest'), // biome-ignore format: a bone
  ...bone('nape', NAPE[0]!, [flesh(NAPE, 'leaf_dark'), ...plates(NAPE, 'cream', 0.26)], 'neck'),
  ...bone('head', NAPE[2]!, head(), 'nape'),
  ...bone('jaw', [0, 1.05, 2.52, 0], jaw(), 'head'),
  ...TAILS.flatMap((stations, i) => bone(`tail-${i + 1}`, stations[0]!, [flesh(stations, 'leaf_dark', 10), ...plates(stations, 'cream', 0.28 - i * 0.06)], i ? `tail-${i}` : undefined)), // biome-ignore format: a bone
  ...(
    [
      [-1, 'right'],
      [1, 'left'],
    ] as const
  ).flatMap(([side, name]) => [
    // biome-ignore format: a table
    ...bone(`arm-${name}`, [side * 0.4, 0.3, 0.95, 0], arm(side), 'chest'),
    ...bone(`wing-${name}`, [side * 0.3, -0.1, 1.05, 0], wing(side), 'chest'),
  ]),
]
