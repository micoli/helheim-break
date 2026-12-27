import { CHAIN, FRONT_LEG, HIND_LEG, HOUND_BONES } from '../../src/game/houndBones.ts'
import { at, flesh, pivotOf, spike, wedge } from './beast.ts'
import { box, cyl, jointed, spread } from './kit.ts'
import { type Part, rotate, type Vec3 } from './mesh.ts'
import { limb } from './organic.ts'

const { chest, embers, neck, head, jaw, tail, tailTip, chain, front, hind } = HOUND_BONES

// How finely the round parts are cut.
interface Detail {
  body: number
  limbs: number
  steps: number
}
const FINE: Detail = { body: 12, limbs: 9, steps: 3 }
// For those who come in packs.
export const LIGHT: Detail = { body: 8, limbs: 6, steps: 2 }

const hindquarters = ({ body, steps }: Detail): Part[] => [
  flesh([[-0.82, 1.02, 0.12], [-0.72, 1.02, 0.25], [-0.5, 1.02, 0.31], [-0.15, 1.02, 0.26], [0.1, 1.02, 0.29]], 'black', 1.02, body, steps), // biome-ignore format: stations
  ...spread([-0.62, -0.42, -0.22], (ahead) => spike(0, 1.24, ahead, 0.09, 0.2, 60, 'iron')),
  ...spread([-0.06, 0.06], (side) => box(side * 1, 0.02, 0.76, 0.05, 0.3, 0.02, 'iron')),
]

const ribs = (): Part[] =>
  spread([0.02, 0.18, 0.34], (ahead) =>
    spread([-1, 1], (side) => at(rotate(box(0, 0, -0.17, 0.03, 0.05, 0.34, 'iron', [1, 0.6]), side * -12, 'Y'), side * 0.365, 1.0, ahead)),
  )

const trunk = ({ body, limbs, steps }: Detail): Part[] => [
  flesh([[-0.1, 1.02, 0.27], [0.15, 1.03, 0.36], [0.45, 1.05, 0.4], [0.66, 1.1, 0.33], [0.78, 1.12, 0.18]], 'black', 1.02, body, steps), // biome-ignore format: stations
  ...ribs(),
  // The blood of those he caught, from the throat to between the legs.
  at(wedge(0.4, 0.46, 0.12, 'red', [0.7, 0.75]), 0, 0.98, 0.68),
  ...spread([-0.13, 0, 0.13], (side, i) => spike(side, 0.8, 0.68, 0.07, 0.24 + (i % 2) * 0.08, 180, 'red')),
  // Shoulder blades.
  ...spread([-1, 1], (side) => limb([[side * 0.26, -0.46, 0.8, 0.09], [side * 0.27, -0.44, 0.98, 0.16], [side * 0.24, -0.4, 1.2, 0.13], [side * 0.18, -0.34, 1.34, 0.03]], 'black', limbs)), // biome-ignore format: stations
]

const mane = (): Part[] => [
  ...spread([0.5, 0.3, 0.08], (ahead) => spike(0, 1.38, ahead, 0.12, 0.3, 58, 'iron')),
  ...spread([0.52, 0.3], (ahead) => spread([-0.17, 0.17], (side) => spike(side, 1.32, ahead, 0.1, 0.26, 62, 'iron'))),
]

// Hidden in the back, and turned out in rage.
const fire = (): Part[] => [
  ...spread([0.52, 0.32, 0.1, -0.1], (ahead, i) => spike(0, embers[1], ahead, 0.1, 0.5 + (i % 2) * 0.1, 28, 'alert')),
  ...spread([0.42, 0.18], (ahead) => spread([-0.12, 0.12], (side) => spike(side, embers[1], ahead, 0.08, 0.42, 34, 'orange'))),
]

const throat = ({ body, steps }: Detail): Part[] => [
  flesh([[0.45, 1.06, 0.3], [0.7, 1.22, 0.27], [1, 1.45, 0.2]], 'black', 1, body, steps), // biome-ignore format: stations
  ...spread([[0.66, 1.42], [0.82, 1.54], [0.95, 1.62]] as const, ([ahead, up]) => spike(0, up, ahead, 0.11, 0.28, 62, 'iron')), // biome-ignore format: a table
  at(rotate(cyl(0, 0, -0.05, 0.29, 0.1, 'steel', 10), 52, 'X'), 0, 1.24, 0.74),
  ...spread([-1, 1], (side) => at(rotate(cyl(0, 0, 0, 0.045, 0.14, 'steel', 4, 0.005), side * 90, 'Y'), side * 0.27, 1.25, 0.74)),
]

const skull = ({ body, steps }: Detail): Part[] => [
  flesh([[0.86, 1.47, 0.12], [0.94, 1.5, 0.18], [1.06, 1.52, 0.185], [1.18, 1.505, 0.135], [1.32, 1.49, 0.105], [1.46, 1.48, 0.09], [1.55, 1.47, 0.05]], 'black', 1, body, steps), // biome-ignore format: stations
  at(wedge(0.12, 0.05, 0.34, 'iron', [0.7, 0.8]), 0, 1.57, 1.16),
  at(wedge(0.11, 0.08, 0.05, 'tyre'), 0, 1.5, 1.52),
  ...spread([-0.11, 0.11], (side) => at(wedge(0.1, 0.06, 0.07, 'alert'), side, 1.6, 1.17)),
  ...spread([-0.12, 0.12], (side) => at(wedge(0.13, 0.05, 0.14, 'iron'), side, 1.65, 1.03)),
  ...spread([-1, 1], (side) => at(rotate(cyl(0, 0, 0, 0.1, 0.34, 'black', 6, 0.01), side * 16, 'Y'), side * 0.14, 1.6, 0.96)),
  ...spread([-1, 1], (side) =>
    spread([1.24, 1.34, 1.47], (ahead, i) => spike(side * (0.09 - i * 0.012), 1.42, ahead, 0.025, i === 2 ? 0.13 : 0.08, 180, 'white')),
  ),
]

// Squashed around a height.
const flat = (part: Part, height: number): Part => ({
  ...part,
  vertices: part.vertices.map(([x, y, z]) => [x, y, height + (z - height) * 0.45]),
})

const lowerJaw = ({ body, steps }: Detail): Part[] => [
  flat(flesh([[1, 1.36, 0.08], [1.1, 1.36, 0.1], [1.32, 1.36, 0.08], [1.48, 1.365, 0.03]], 'black', 1, body, steps), 1.36), // biome-ignore format: stations
  at(wedge(0.12, 0.03, 0.36, 'red', [0.8, 1]), 0, 1.395, 1.08),
  ...spread([-1, 1], (side) =>
    spread([1.26, 1.42], (ahead, i) => spike(side * (0.075 - i * 0.02), 1.38, ahead, 0.022, 0.07 + i * 0.04, 0, 'white')),
  ),
]

const brush = ({ limbs, steps }: Detail): Part[] => [flesh([[-0.68, 1.1, 0.1], [-0.85, 0.98, 0.11], [-1.02, 0.8, 0.1]], 'black', 1, limbs, steps)] // biome-ignore format: stations
const brushTip = ({ limbs, steps }: Detail): Part[] => [flesh([[-0.98, 0.84, 0.1], [-1.14, 0.66, 0.11], [-1.34, 0.52, 0.02]], 'iron', 1, limbs, steps)] // biome-ignore format: stations

const paw = (side: number, up: number, ahead: number, sides: number): Part[] => [
  limb(
    [[side, 0.1 - ahead, up - 0.02, 0.05], [side, 0.04 - ahead, up - 0.01, 0.085], [side, -0.1 - ahead, up - 0.02, 0.095], [side, -0.2 - ahead, up - 0.045, 0.05]], // biome-ignore format: stations
    'black',
    sides,
  ),
  ...spread([-0.065, 0, 0.065], (off) => at(wedge(0.035, 0.05, 0.1, 'stone', [0.4, 0.4]), side + off, up - 0.07, ahead + 0.18)),
]

// Thickest a little below its top, where the muscle is.
const muscle = (side: number, ahead: number, top: number, length: number, from: number, to: number, sides: number) => {
  const station = (down: number, radius: number) => [side, -ahead, top - length * down, radius] as const
  return limb(
    [station(1.02, to * 0.7), station(0.94, to), station(0.6, from * 0.35 + to * 0.65), station(0.25, from * 0.92), station(0.06, from * 0.75), station(0, from * 0.4)], // biome-ignore format: stations
    'black',
    sides,
  )
}

const frontLeg = (sign: -1 | 1, name: string, { limbs }: Detail): Part[] => {
  const [side, up, ahead] = [front[0] * sign, front[1], front[2]]
  const elbow = up - FRONT_LEG.upper
  const wrist = elbow - FRONT_LEG.lower
  const pivot = (height: number): Vec3 => [side, -ahead, height]
  return [
    ...jointed(`front-${name}-upper`, pivot(up), [muscle(side, ahead, up + 0.1, FRONT_LEG.upper + 0.1, 0.19, 0.105, limbs)], 'chest'),
    ...jointed(
      `front-${name}-lower`,
      pivot(elbow),
      [
        muscle(side, ahead, elbow + 0.03, FRONT_LEG.lower + 0.03, 0.105, 0.075, limbs),
        at(rotate(cyl(0, 0, 0, 0.05, 0.16, 'iron', 4, 0.005), -140, 'X'), side, elbow, ahead - 0.05),
      ],
      `front-${name}-upper`,
    ),
    ...jointed(`front-${name}-paw`, pivot(wrist), paw(side, wrist, ahead, limbs), `front-${name}-lower`),
  ]
}

const hindLeg = (sign: -1 | 1, name: string, { limbs }: Detail): Part[] => {
  const [side, up, ahead] = [hind[0] * sign, hind[1], hind[2]]
  const knee = up - HIND_LEG.upper
  const ankle = knee - HIND_LEG.lower
  const toes = ankle - HIND_LEG.hock
  const pivot = (height: number): Vec3 => [side, -ahead, height]
  return [
    ...jointed(`hind-${name}-upper`, pivot(up), [muscle(side, ahead, up + 0.12, HIND_LEG.upper + 0.12, 0.23, 0.125, limbs)]),
    ...jointed(
      `hind-${name}-lower`,
      pivot(knee),
      [muscle(side, ahead, knee + 0.03, HIND_LEG.lower + 0.03, 0.125, 0.075, limbs)],
      `hind-${name}-upper`,
    ),
    ...jointed(
      `hind-${name}-hock`,
      pivot(ankle),
      [muscle(side, ahead, ankle + 0.04, HIND_LEG.hock + 0.04, 0.075, 0.055, limbs)],
      `hind-${name}-lower`,
    ),
    ...jointed(`hind-${name}-paw`, pivot(toes), paw(side, toes, ahead, limbs), `hind-${name}-hock`),
  ]
}

// Two flat links to a joint, each a quarter turn from the next, and a torn ring at the end.
const brokenChain = (): Part[] => {
  const [, up, ahead] = chain
  const half = CHAIN.length / 2
  const link = (top: number, turned: boolean) => {
    const [wide, thin] = [0.15, 0.05]
    const bar = (off: number) =>
      turned
        ? box(0, -ahead + off, top - half - 0.03, thin, 0.05, half + 0.06, 'steel')
        : box(off, -ahead, top - half - 0.03, 0.05, thin, half + 0.06, 'steel')
    const end = (height: number) => box(0, -ahead, height, turned ? thin : wide, turned ? wide : thin, 0.05, 'steel')
    return [bar(-wide / 2), bar(wide / 2), end(top - 0.02), end(top - half - 0.03)]
  }
  return Array.from({ length: CHAIN.links }, (_, i) => {
    const top = up - i * CHAIN.length
    const parts = [...link(top, false), ...link(top - half, true)]
    if (i === CHAIN.links - 1) parts.push(cyl(0, -ahead, top - CHAIN.length - 0.2, 0.05, 0.22, 'iron', 6, 0.12))
    return jointed(`chain-${i + 1}`, [0, -ahead, top], parts, i ? `chain-${i}` : 'neck')
  }).flat()
}

// About 1.4 at the shoulder and 2.9 from nose to tail.
export const hound = (detail = FINE): Part[] => [
  ...hindquarters(detail),
  ...jointed('chest', pivotOf(chest), [...trunk(detail), ...mane()]),
  ...jointed('embers', pivotOf(embers), fire(), 'chest'),
  ...jointed('neck', pivotOf(neck), throat(detail), 'chest'),
  ...jointed('head', pivotOf(head), skull(detail), 'neck'),
  ...jointed('jaw', pivotOf(jaw), lowerJaw(detail), 'head'),
  ...jointed('tail', pivotOf(tail), brush(detail)),
  ...jointed('tail-tip', pivotOf(tailTip), brushTip(detail), 'tail'),
  ...brokenChain(),
  ...([[1, 'left'], [-1, 'right']] as const).flatMap(([sign, name]) => [...frontLeg(sign, name, detail), ...hindLeg(sign, name, detail)]), // biome-ignore format: a table
]
