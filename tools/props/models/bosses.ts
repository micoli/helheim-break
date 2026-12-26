import { blade, longSpear } from '../blades.ts'
import { dragon } from '../dragon.ts'
import { eagle } from '../eagle.ts'
import { antlers, beard, cloak, eyes, furCollar, helmet, hornedBy, pads, rags, robe, roundShield } from '../gear.ts'
import { ball, box, cyl, jointed, oval, recolored, spread, tube } from '../kit.ts'
import type { Part } from '../mesh.ts'
import { limb } from '../organic.ts'
import { person } from '../person.ts'

const wings = (reach: number) =>
  spread(
    [-1, 1],
    (side) =>
    spread([0, 1, 2], (i) => limb([[side * 0.13, 0.02, 1.58, 0.03], [side * (0.2 + i * 0.03), 0.08, 1.7 - i * 0.04, 0.035], [side * (0.2 + i * 0.07), 0.16, 1.68 + reach - i * 0.09, 0.004]], 'white', 3)), // biome-ignore format: stations
  )
export const modgud = () =>
  person({
    coat: 'steel',
    trousers: 'navy',
    hands: 'black',
    hair: 'yellow',
    woman: true,
    hat: [
      oval(0, 0, 1.56, 0.14, 0.15, 0.07, 'gold', 0.95, 8),
      oval(0, 0, 1.63, 0.132, 0.142, 0.06, 'gold', 0.4, 8),
      box(0, -0.145, 1.5, 0.025, 0.025, 0.1, 'gold'),
      ...wings(0.26),
    ],
    gear: [
      ...cloak('blue', 1.05),
      ...pads('gold', 0.11),
      box(0, -0.155, 1.12, 0.05, 0.03, 0.2, 'gold', [2.4, 1]),
      // The keys of the bridge.
      cyl(0.16, -0.13, 0.84, 0.05, 0.02, 'gold', 6),
      ...spread([0.14, 0.19], (x) => box(x, -0.14, 0.68, 0.018, 0.018, 0.16, 'gold')),
    ],
    robe: [...rags('steel', 0.5, 0.17), box(0, -0.16, 0.36, 0.17, 0.03, 0.5, 'blue')],
    weapon: longSpear('wood_dark', 'gold', 'steel'),
    offhand: roundShield('blue', 'gold', 0.4),
  })
// What she repeats a moment later is seen on her: the colours of a ghost.
export const modgudDoubled = () =>
  recolored(
    [...modgud(), ...jointed('torso', [0, 0, 0.9], spread([-1, 1], (side) => limb([[side * 0.15, 0.16, 1.3, 0.06], [side * 0.5, 0.3, 1.65, 0.07], [side * 0.8, 0.4, 1.35, 0.004]], 'screen', 3)))], // biome-ignore format: stations
    { steel: 'glass', blue: 'navy', gold: 'screen', skin: 'snow', yellow: 'white', wood_dark: 'glass' },
  )

const anchor: Part[] = [
  cyl(0, 0, -0.75, 0.035, 0.75, 'iron', 6),
  tube(0, 0, -0.08, 0.03, 0.4, 'iron', 'X', 6),
  ...spread([-1, 1], (side) => [
    limb([[0, 0, -0.75, 0.05], [side * 0.2, 0, -0.68, 0.045], [side * 0.32, 0, -0.48, 0.03]], 'iron', 5), // biome-ignore format: stations
    box(side * 0.31, 0, -0.5, 0.14, 0.08, 0.13, 'steel', [0.1, 0.4]),
  ]),
  ...spread([0, 1, 2, 3], (i) => box(0, 0.05 + i * 0.03, 0.02 + i * 0.1, i % 2 ? 0.08 : 0.03, i % 2 ? 0.03 : 0.08, 0.12, 'steel')),
]
const tiller: Part[] = [
  cyl(0, 0, -1.05, 0.04, 1.45, 'wood_dark', 7),
  box(0, -0.12, -1.35, 0.07, 0.42, 0.7, 'wood', [1, 0.55]),
  ...spread([-1.2, -0.85], (z) => box(0, -0.12, z, 0.085, 0.4, 0.05, 'iron')),
]
export const hrym = () =>
  person({
    coat: 'field_grey',
    trousers: 'wood_dark',
    skin: 'glass',
    hands: 'glass',
    hat: [...helmet('iron'), ...hornedBy('cream', 0.34, 0.26), ...beard('snow', 0.4), ...eyes('white')],
    gear: [
      ball(0, 0, 1.2, 0.26, 'field_grey', 5),
      ...furCollar('khaki'),
      ...pads('iron', 0.17),
      ...cloak('navy', 0.9).slice(0, 1),
      // The nails of the dead, of which his ship is made.
      ...spread([-0.16, -0.08, 0, 0.08, 0.16], (x) => box(x, -0.245 + Math.abs(x) * 0.3, 0.98, 0.06, 0.03, 0.12, 'cream', [0.8, 1])),
      oval(0, 0, 0.86, 0.21, 0.17, 0.1, 'iron'),
    ],
    robe: rags('khaki', 0.55, 0.22),
    weapon: tiller,
    offhand: anchor,
  })
export const hrymRimed = () =>
  recolored(
    [
      ...hrym(),
      ...jointed('torso', [0, 0, 0.9], spread([[-0.3, 0.04, 0.3], [-0.2, 0.14, 0.42], [0, 0.2, 0.5], [0.2, 0.14, 0.42], [0.3, 0.04, 0.3]] as const, ([x, y, length]) => limb([[x, y, 1.4, 0.07], [x * 1.4, y + 0.1, 1.4 + length, 0.004]], 'glass', 3))), // biome-ignore format: a table
    ],
    { iron: 'glass', field_grey: 'blue', khaki: 'snow', wood_dark: 'navy', wood: 'glass', steel: 'snow' },
  )

export const nidhogg = () => dragon()
export const nidhoggGorged = () =>
  recolored(
    dragon([
      ball(0, -0.05, 0.62, 0.62, 'screen', 10),
      ...spread([[-0.45, -0.5, 0.7], [0.45, -0.45, 0.8], [0.3, -0.72, 1.1], [-0.25, -0.75, 1.15]] as const, ([x, y, z]) => ball(x, y, z, 0.13, 'screen', 6)), // biome-ignore format: a table
    ]),
    { leaf_dark: 'black', khaki: 'olive_dark', olive: 'leaf_dark', cream: 'screen' },
  )
export const hraesvelg = () => eagle()

// The living side is the left one.
const deadHalf = (part: Part): Part => ({ ...part, vertices: part.vertices.map(([x, y, z]) => [Math.min(x, 0), y, z] as const) })
export const hel = () =>
  person({
    coat: 'black',
    trousers: 'black',
    hands: 'cream',
    hair: 'black',
    woman: true,
    hat: [
      ...[
        oval(0, -0.012, 1.392, 0.09, 0.1, 0.09, 'navy', 1.3),
        oval(0, -0.002, 1.482, 0.117, 0.129, 0.11, 'navy', 1),
        oval(0, -0.002, 1.592, 0.117, 0.129, 0.06, 'navy', 0.55),
      ].map(deadHalf),
      box(-0.048, -0.13, 1.52, 0.05, 0.02, 0.035, 'screen'),
      ...spread([-0.02, -0.045, -0.07], (x) => box(x, -0.125, 1.425, 0.016, 0.02, 0.04, 'cream')),
      oval(0, 0, 1.6, 0.13, 0.138, 0.04, 'gold', 1, 10),
      ...antlers('black'),
      ...spread([-0.06, 0, 0.06], (x) => cyl(x, -0.12, 1.62, 0.025, 0.22 - Math.abs(x) * 1.6, 'gold', 4, 0.003)),
    ],
    gear: [
      ...cloak('navy', 1.15),
      ...furCollar('black'),
      ...spread([1.02, 1.1, 1.18], (z) => box(-0.08, -0.15, z, 0.15, 0.03, 0.025, 'cream')),
      box(0.09, -0.15, 1.2, 0.05, 0.03, 0.05, 'gold'),
    ],
    robe: [
      robe('black', 0.04, 0.4),
      oval(0, 0, 0.04, 0.405, 0.355, 0.07, 'screen', 0.97, 10),
      box(0, -0.27, 0.1, 0.2, 0.09, 0.76, 'navy', [0.6, 1]),
    ],
    // Famine, her knife.
    weapon: blade('screen', 0.7),
  })
