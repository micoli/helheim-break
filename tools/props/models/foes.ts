import { blade, claws, club, doubleAxe, hammer, machete, oar, pickaxe, staffOf } from '../blades.ts'
import {
  antlers,
  beard,
  cloak,
  eyes,
  furCollar,
  helmet,
  hood,
  hornedBy,
  mask,
  pads,
  plateCarrier,
  pouches,
  rags,
  robe,
  roundShield,
  spikes,
} from '../gear.ts'
import { ball, box, cyl, oval, spread, tube } from '../kit.ts'
import { limb } from '../organic.ts'
import { person } from '../person.ts'
import { crossbow } from '../rifles.ts'

// Gjallarbrú.
export const shieldBearer = () =>
  person({
    coat: 'blue',
    trousers: 'iron',
    hands: 'black',
    hat: [...helmet('steel'), mask('iron'), box(0, -0.18, 1.45, 0.03, 0.03, 0.16, 'gold')],
    gear: [...plateCarrier('steel', 'iron').slice(0, 3), ...pads('steel')],
    weapon: blade('steel', 0.4),
    offhand: roundShield('blue', 'gold', 0.46),
  })
export const oathbreaker = () =>
  person({
    coat: 'field_grey',
    trousers: 'navy',
    skin: 'stone',
    hair: 'black',
    hat: eyes('glass'),
    gear: [
      oval(0, 0, 1.39, 0.09, 0.09, 0.05, 'wood_light', 1, 8),
      box(0.05, -0.15, 1.02, 0.035, 0.035, 0.38, 'wood_light'),
      box(-0.12, 0.17, 0.7, 0.24, 0.03, 0.66, 'blue', [0.7, 1]),
    ],
    robe: rags('field_grey', 0.55),
    weapon: blade('iron', 0.4, true),
  })
export const bridgeWatcher = () =>
  person({
    coat: 'navy',
    trousers: 'field_grey',
    hands: 'black',
    hat: [cyl(0, 0, 1.56, 0.27, 0.03, 'steel', 12, 0.17), oval(0, 0, 1.59, 0.15, 0.16, 0.11, 'steel', 0.45, 8), mask('navy')],
    gear: [...cloak('blue', 0.7), box(0, -0.145, 1, 0.07, 0.02, 0.34, 'gold')],
    rifle: crossbow('wood_dark', 'steel', 'steel'),
  })

// Náströnd.
export const venomRusher = () =>
  person({
    coat: 'leaf_dark',
    trousers: 'olive_dark',
    skin: 'leaf',
    hands: 'leaf',
    hat: [
      ...eyes('screen'),
      ...spread([-0.09, 0, 0.09], (x) => limb([[x, 0.02, 1.62, 0.035], [x * 1.7, 0.16, 1.8 - Math.abs(x), 0.004]], 'screen', 4)), // biome-ignore format: stations
    ],
    gear: [
      ...spikes('screen', [[-0.14, 0.12, 1.28], [0.14, 0.12, 1.28], [0, 0.14, 1.14]], 0.2), // biome-ignore format: a table
      ...spread([[-0.1, 1.16], [0.09, 1.25], [0.03, 1.02]] as const, ([x, z]) => ball(x, -0.13, z, 0.045, 'screen', 5)), // biome-ignore format: a table
    ],
    weapon: claws('screen'),
    offhand: claws('screen'),
  })
export const drowned = () =>
  person({
    coat: 'navy',
    trousers: 'field_grey',
    skin: 'glass',
    hair: 'olive_dark',
    hat: [
      ...eyes('white'),
      ...spread([-0.12, -0.05, 0.08, 0.13], (x, i) => box(x, -0.07 + (i % 2) * 0.05, 1.28, 0.03, 0.03, 0.34, 'olive_dark', [1.8, 1])),
    ],
    gear: [
      ...spread([-0.16, -0.02, 0.14], (x, i) => box(x, -0.15, 0.82 + i * 0.06, 0.04, 0.03, 0.42 - i * 0.05, 'leaf_dark', [2, 1])),
      oval(0, 0, 1.3, 0.23, 0.17, 0.08, 'leaf_dark', 0.7, 8),
    ],
    robe: rags('leaf_dark', 0.6),
    rifle: crossbow('field_grey', 'copper', 'copper'),
  })
export const bloated = () =>
  person({
    coat: 'olive',
    trousers: 'olive_dark',
    skin: 'khaki',
    hat: [...eyes('screen'), oval(0, 0, 1.36, 0.14, 0.14, 0.1, 'khaki', 0.85, 8)],
    gear: [
      ball(0, -0.08, 1.05, 0.33, 'khaki', 10),
      ...pads('olive', 0.16),
      box(0, -0.4, 0.96, 0.03, 0.03, 0.2, 'red'),
      ...spread([1, 1.09], (z) => box(0, -0.41, z, 0.14, 0.02, 0.022, 'cream')),
    ],
    robe: rags('olive', 0.5, 0.24),
    weapon: club('wood_dark', 'cream', 'stone'),
  })

// Naglfar.
const bomb = [
  ball(0, 0, -0.12, 0.13, 'iron', 8),
  cyl(0, 0, -0.01, 0.04, 0.05, 'black', 6),
  cyl(0, 0, 0.04, 0.012, 0.07, 'cream', 4),
  ball(0, 0, 0.12, 0.03, 'alert', 4),
]
export const bomber = () =>
  person({
    coat: 'wood_dark',
    trousers: 'black',
    hands: 'black',
    hat: [...hood('red', 0.05), mask('black'), ...spread([-0.05, 0.05], (x) => tube(x, -0.13, 1.54, 0.042, 0.05, 'lamp', 'Y', 6))],
    gear: [
      box(0, 0.24, 0.86, 0.4, 0.22, 0.4, 'wood'),
      ...spread([-0.11, 0.11], (x) => ball(x, 0.24, 1.34, 0.12, 'iron', 6)),
      ...spread([-0.13, 0, 0.13], (x) => ball(x, -0.16, 0.92, 0.055, 'iron', 5)),
      box(0, -0.145, 1.1, 0.4, 0.03, 0.05, 'red'),
    ],
    weapon: bomb,
  })
export const deckhand = () =>
  person({
    coat: 'cream',
    trousers: 'navy',
    hat: [
      oval(0, 0, 1.58, 0.135, 0.145, 0.08, 'red', 0.6, 8),
      box(0.1, 0.14, 1.46, 0.05, 0.03, 0.16, 'red', [1.6, 1]),
      ...beard('wood_dark', 0.12),
    ],
    gear: [...spread([1.02, 1.14, 1.26], (z) => oval(0, 0, z, 0.208, 0.152, 0.05, 'blue')), oval(0, 0, 0.88, 0.185, 0.14, 0.07, 'red')],
    weapon: machete(),
    offhand: [limb([[0, 0, -0.04, 0.02], [0, -0.02, -0.16, 0.02], [0, -0.13, -0.2, 0.017], [0, -0.16, -0.1, 0.004]], 'steel', 5)], // biome-ignore format: stations
  })
export const oarsman = () =>
  person({
    coat: 'skin',
    trousers: 'navy',
    hat: [...beard('red', 0.24), oval(0, 0, 1.6, 0.13, 0.14, 0.06, 'red', 0.5, 8), cyl(0, 0.1, 1.6, 0.03, 0.16, 'red', 5, 0.05)],
    gear: [
      ball(0, 0, 1.22, 0.24, 'skin', 8),
      ...pads('skin', 0.14),
      box(0, -0.2, 0.98, 0.1, 0.12, 0.36, 'wood_dark', [0.8, 1]),
      oval(0, 0, 0.86, 0.2, 0.16, 0.1, 'wood_dark'),
    ],
    weapon: oar(),
  })

// The crags of the wind.
const feathers = (color: 'white' | 'cream' | 'stone', length: number) =>
  spread([-1, 1], (side) =>
    spread(
      [0, 1, 2, 3],
      (i) =>
      limb([[side * 0.18, 0.1, 1.36 - i * 0.05, 0.05], [side * (0.42 - i * 0.05), 0.2, 1.36 - i * 0.12, 0.05], [side * (0.42 + length - i * 0.09), 0.3, 1.5 - i * 0.24, 0.004]], color, 4), // biome-ignore format: stations
    ),
  )
const beak = [box(0, -0.2, 1.46, 0.05, 0.12, 0.05, 'yellow', [1.8, 1.8]), box(0, -0.25, 1.42, 0.03, 0.03, 0.05, 'yellow', [1.4, 1.4])]
export const galeShooter = () =>
  person({
    coat: 'white',
    trousers: 'glass',
    hands: 'black',
    hat: [
      oval(0, 0, 1.56, 0.14, 0.15, 0.1, 'white', 0.6, 8),
      ...spread([-0.06, 0, 0.06], (x) => limb([[x, 0.04, 1.62, 0.04], [x * 2, 0.2, 1.88 - Math.abs(x), 0.004]], 'glass', 4)), // biome-ignore format: stations
      ...beak,
    ],
    gear: feathers('white', 0.35),
    rifle: crossbow('white', 'glass', 'gold', 0.44),
  })
export const plucked = () =>
  person({
    coat: 'skin',
    trousers: 'khaki',
    hands: 'yellow',
    hat: [...beak, limb([[0, 0.02, 1.62, 0.03], [0, 0.12, 1.78, 0.004]], 'white', 4), ...eyes('black')], // biome-ignore format: stations
    gear: [
      ...spread([[-0.15, 0.1, 1.24], [0.12, 0.13, 1.1], [0.17, 0, 1.3], [-0.05, 0.15, 1.32]] as const, ([x, y, z]) => limb([[x, y, z, 0.035], [x * 1.9, y + 0.12, z - 0.1, 0.004]], 'white', 4)), // biome-ignore format: a table
      oval(0, 0, 1.36, 0.16, 0.14, 0.06, 'cream', 0.7, 8),
    ],
    robe: rags('cream', 0.6),
    weapon: claws('yellow'),
    offhand: claws('yellow'),
  })
export const cragBreaker = () =>
  person({
    coat: 'stone_dark',
    trousers: 'wood_dark',
    hands: 'stone',
    hat: [...helmet('stone_dark'), ...beard('stone', 0.18)],
    gear: [
      ...spread([-1, 1], (side) => [
        box(side * 0.27, 0, 1.26, 0.26, 0.3, 0.2, 'stone', [0.6, 0.6]),
        box(side * 0.34, 0.02, 1.4, 0.12, 0.14, 0.12, 'stone_dark', [0.3, 0.3]),
      ]),
      box(0, -0.02, 0.98, 0.42, 0.36, 0.28, 'stone', [0.9, 0.85]),
      box(0, 0.2, 1.1, 0.3, 0.16, 0.26, 'stone_dark', [0.7, 0.6]),
    ],
    weapon: pickaxe(),
  })

// Gnipahellir.
const skull = [
  ball(0, 0, 0.08, 0.11, 'cream', 7),
  box(0, -0.06, -0.04, 0.1, 0.09, 0.08, 'cream'),
  ...spread([-0.04, 0.04], (x) => box(x, -0.1, 0.06, 0.035, 0.03, 0.04, 'alert')),
]
export const summoner = () =>
  person({
    coat: 'black',
    trousers: 'black',
    skin: 'stone',
    hands: 'cream',
    hat: [...hood('black'), ...eyes('alert'), ...antlers('cream')],
    gear: [...cloak('red', 0.95), ...spread([-0.08, 0, 0.08], (x) => ball(x, -0.15, 1.2 - (x ? 0 : 0.05), 0.035, 'cream', 5))],
    robe: [robe('black', 0.15, 0.32), oval(0, 0, 0.15, 0.325, 0.285, 0.07, 'red', 0.97)],
    weapon: staffOf('wood_dark', skull),
  })
export const caveWatcher = () =>
  person({
    coat: 'stone_dark',
    trousers: 'black',
    hands: 'black',
    hat: [...hood('iron', 0.02), mask('black'), ...eyes('orange')],
    gear: [...furCollar('iron'), ...pouches('wood_dark'), ...spread([-0.1, 0, 0.1], (x) => limb([[x, -0.17, 1.34, 0.018], [x * 1.1, -0.21, 1.24, 0.003]], 'cream', 4))], // biome-ignore format: stations
    robe: rags('iron', 0.55),
    rifle: crossbow('cream', 'cream', 'orange'),
  })

// The Iron Wood.
export const ironBrute = () =>
  person({
    coat: 'iron',
    trousers: 'iron',
    hands: 'iron',
    boots: 'iron',
    hat: [
      cyl(0, 0, 1.33, 0.155, 0.32, 'iron', 8, 0.14),
      cyl(0, 0, 1.65, 0.14, 0.1, 'steel', 8, 0.02),
      box(0, -0.135, 1.51, 0.18, 0.04, 0.035, 'alert'),
      ...hornedBy('steel', 0.3, 0.24),
    ],
    gear: [
      box(0, 0, 0.96, 0.46, 0.38, 0.36, 'iron', [1.05, 0.9]),
      ...spread([-0.29, 0.29], (x) => [
        box(x, 0, 1.28, 0.26, 0.32, 0.16, 'steel', [0.6, 0.7]),
        cyl(x, 0, 1.42, 0.05, 0.2, 'iron', 4, 0.004),
      ]),
      box(0, -0.195, 1.1, 0.14, 0.03, 0.14, 'alert'),
    ],
    weapon: hammer('black', 'iron', 'alert', 1.15),
  })
export const wolfskin = () =>
  person({
    coat: 'skin',
    trousers: 'wood_dark',
    hat: [
      oval(0, 0.03, 1.4, 0.15, 0.13, 0.18, 'iron', 1, 8),
      oval(0, 0, 1.57, 0.15, 0.17, 0.08, 'iron', 0.6, 8),
      box(0, -0.16, 1.57, 0.13, 0.17, 0.07, 'iron', [0.8, 0.9]),
      box(0, -0.25, 1.6, 0.05, 0.03, 0.04, 'black'),
      ...spread([-0.09, 0.09], (x) => cyl(x, 0.03, 1.62, 0.05, 0.14, 'iron', 4, 0.004)),
      ...beard('wood', 0.12),
    ],
    gear: [...furCollar('iron'), box(0, 0.18, 0.62, 0.36, 0.05, 0.74, 'iron', [1.2, 1]), limb([[0, 0.2, 0.66, 0.05], [0, 0.3, 0.45, 0.06], [0, 0.34, 0.25, 0.01]], 'iron', 5)], // biome-ignore format: stations
    weapon: claws('steel'),
    offhand: claws('steel'),
  })
export const woodStalker = () =>
  person({
    coat: 'olive',
    trousers: 'wood_dark',
    hands: 'wood_dark',
    hat: [...hood('leaf_dark'), mask('wood_dark'), ...antlers('wood')],
    gear: [...cloak('leaf_dark', 0.75), ...spread([[-0.18, 1.3], [0.2, 1.34], [-0.05, 1.36]] as const, ([x, z]) => box(x, -0.13, z - 0.1, 0.03, 0.02, 0.12, 'leaf', [4, 1]))], // biome-ignore format: a table
    robe: rags('leaf', 0.6),
    rifle: crossbow('wood', 'leaf_dark', 'iron'),
  })

// The roots of Yggdrasil.
export const wraith = () =>
  person({
    coat: 'glass',
    trousers: 'black',
    skin: 'black',
    hands: 'white',
    boots: 'black',
    hat: [...hood('white', 0.22), ...eyes('screen')],
    gear: [...cloak('glass', 0.7), ...spread([-1, 1], (side) => limb([[side * 0.22, 0.05, 1.3, 0.09], [side * 0.36, 0.16, 1, 0.07], [side * 0.42, 0.22, 0.62, 0.004]], 'white', 5))], // biome-ignore format: stations
    robe: [robe('white', 0.3, 0.3), ...rags('glass', 0.12, 0.25)],
    weapon: claws('white'),
    offhand: claws('white'),
  })
export const rootSeer = () =>
  person({
    coat: 'wood_dark',
    trousers: 'olive_dark',
    hands: 'wood',
    hat: [
      oval(0, 0, 1.36, 0.135, 0.145, 0.3, 'wood', 0.9, 7),
      tube(0, -0.14, 1.54, 0.055, 0.04, 'lamp', 'Y', 7),
      ...spread([0, 1, 2, 3, 4], (i) => {
        const angle = (i * Math.PI * 2) / 5 + 0.3
        const [x, y] = [Math.cos(angle), Math.sin(angle)]
        return limb([[x * 0.07, y * 0.07, 1.62, 0.035], [x * 0.17, y * 0.17, 1.76, 0.022], [x * 0.14, y * 0.14, 1.92 + (i % 2) * 0.08, 0.003]], 'wood_dark', 4) // biome-ignore format: stations
      }),
    ],
    gear: [...furCollar('leaf_dark')],
    robe: rags('wood', 0.4),
    rifle: crossbow('wood_dark', 'wood', 'lamp'),
  })
export const barkskin = () =>
  person({
    coat: 'wood',
    trousers: 'wood_dark',
    skin: 'wood',
    hands: 'wood_dark',
    boots: 'wood_dark',
    hat: [
      cyl(0, 0, 1.36, 0.15, 0.32, 'wood_dark', 7, 0.17),
      ...eyes('lamp').map((part) => ({ ...part, vertices: part.vertices.map(([x, y, z]) => [x, y - 0.035, z] as const) })),
      ball(0.06, 0.02, 1.7, 0.13, 'leaf', 6),
      ball(-0.09, 0.04, 1.69, 0.09, 'leaf_dark', 6),
    ],
    gear: [
      cyl(0, 0, 0.92, 0.24, 0.42, 'wood_dark', 8, 0.27),
      ...spread([-1, 1], (side) => [
        tube(side * 0.3, 0, 1.36, 0.13, 0.24, 'wood_dark', 'X', 7),
        ball(side * 0.36, 0.04, 1.48, 0.1, 'leaf', 6),
      ]),
      box(0.06, -0.25, 1.06, 0.06, 0.05, 0.16, 'lamp', [0.5, 1]),
    ],
    weapon: club('wood', 'wood_dark', 'wood_light'),
  })

// The frozen sea.
export const frostRusher = () =>
  person({
    coat: 'glass',
    trousers: 'navy',
    skin: 'snow',
    hands: 'glass',
    hat: [...eyes('blue'), ...spread([-0.08, 0, 0.08], (x) => limb([[x, 0, 1.62, 0.045], [x * 1.8, 0.05, 1.86 - Math.abs(x), 0.004]], 'glass', 4))], // biome-ignore format: stations
    gear: [...spikes('snow', [[-0.16, 0.08, 1.3], [0.16, 0.08, 1.3], [0, 0.12, 1.3], [-0.08, 0.13, 1.12], [0.08, 0.13, 1.12]], 0.28)], // biome-ignore format: a table
    weapon: blade('glass', 0.5),
  })
export const iceWatcher = () =>
  person({
    coat: 'cream',
    trousers: 'field_grey',
    hands: 'navy',
    hat: [...hood('cream', 0.02), oval(0, -0.02, 1.36, 0.16, 0.15, 0.05, 'white', 1, 8), box(0, -0.13, 1.52, 0.19, 0.04, 0.05, 'navy')],
    gear: [...furCollar('white'), oval(0, 0, 0.88, 0.2, 0.155, 0.06, 'navy')],
    robe: [robe('cream', 0.5, 0.24), oval(0, 0, 0.46, 0.25, 0.22, 0.08, 'white', 1, 8)],
    rifle: crossbow('navy', 'glass', 'glass'),
  })
export const rimeBrute = () =>
  person({
    coat: 'navy',
    trousers: 'field_grey',
    skin: 'glass',
    hands: 'glass',
    hat: [...helmet('iron'), ...beard('snow', 0.26), ...hornedBy('glass', 0.26, 0.16)],
    gear: [
      ...furCollar('snow'),
      ...spread([-0.29, 0.29], (x) => [ball(x, 0, 1.36, 0.15, 'snow', 7), cyl(x, 0.02, 1.44, 0.06, 0.24, 'glass', 5, 0.004)]),
      oval(0, 0, 0.94, 0.24, 0.18, 0.28, 'field_grey', 1.05),
    ],
    weapon: hammer('wood_dark', 'glass', 'snow', 1.1),
  })

// Éljúdnir.
export const hallBrute = () =>
  person({
    coat: 'black',
    trousers: 'black',
    hands: 'gold',
    hat: [...helmet('black'), mask('gold'), ...spread([0, 1, 2, 3, 4, 5], (i) => { const angle = (i * Math.PI) / 3; return cyl(Math.cos(angle) * 0.14, Math.sin(angle) * 0.15, 1.6, 0.03, 0.18, 'gold', 4, 0.004) })], // biome-ignore format: a crown
    gear: [
      ...plateCarrier('black', 'gold').slice(0, 3),
      ...spread([-0.28, 0.28], (x) => [box(x, 0, 1.28, 0.26, 0.32, 0.15, 'black', [0.7, 0.8]), box(x, 0, 1.27, 0.28, 0.34, 0.04, 'gold')]),
      box(0, -0.19, 1.02, 0.09, 0.04, 0.22, 'gold', [1.8, 1]),
      box(0, 0.2, 0.55, 0.5, 0.05, 0.8, 'red', [0.85, 1]),
    ],
    weapon: doubleAxe('black', 'gold', 'steel'),
  })
export const hallServant = () =>
  person({
    coat: 'black',
    trousers: 'black',
    skin: 'stone',
    hair: 'black',
    woman: true,
    hat: [
      oval(0, 0.03, 1.56, 0.14, 0.135, 0.09, 'white', 0.6, 8),
      box(0, 0.15, 1.3, 0.24, 0.03, 0.3, 'white', [0.9, 1]),
      box(0, -0.13, 1.515, 0.2, 0.03, 0.045, 'cream'),
    ],
    gear: [box(0, -0.15, 1.08, 0.18, 0.02, 0.2, 'cream'), oval(0, 0, 1.39, 0.08, 0.08, 0.04, 'cream', 1, 8)],
    robe: [robe('black', 0.3, 0.27), box(0, -0.2, 0.36, 0.26, 0.07, 0.5, 'cream', [0.65, 1])],
    weapon: [cyl(0, 0, -0.06, 0.02, 0.14, 'black', 6), box(0, -0.03, -0.38, 0.018, 0.16, 0.3, 'steel')],
  })
export const hallGuard = () =>
  person({
    coat: 'red',
    trousers: 'black',
    hands: 'black',
    hat: [...helmet('gold'), mask('black'), box(0, 0.02, 1.7, 0.04, 0.3, 0.14, 'red', [1, 0.6])],
    gear: [...cloak('black', 0.8), box(0, -0.13, 1, 0.3, 0.08, 0.32, 'gold', [1.1, 0.8]), ...pads('gold', 0.1)],
    rifle: crossbow('black', 'gold', 'steel'),
  })
