import { greatsword, machete, maul, sword } from '../blades.ts'
import { cap, helmet, mask, plateCarrier, pouches } from '../gear.ts'
import { box, cyl, oval, spread } from '../kit.ts'
import { person } from '../person.ts'
import { boltRifle } from '../rifles.ts'

export const hero = () =>
  person({
    coat: 'blue',
    trousers: 'navy',
    hands: 'black',
    hair: 'wood',
    hat: [],
    gear: [
      cyl(0, 0, 1.38, 0.1, 0.06, 'red', 8),
      box(0.06, 0.16, 1.02, 0.1, 0.03, 0.4, 'red', [0.8, 1]),
      ...spread([-0.1, 0.1], (x) => box(x, -0.14, 0.95, 0.05, 0.03, 0.34, 'wood_dark')),
    ],
    weapon: sword(),
  })
export const rusher = () =>
  person({
    coat: 'red',
    trousers: 'black',
    hands: 'black',
    hat: [oval(0, 0, 1.555, 0.124, 0.138, 0.05, 'black'), oval(0, 0, 1.605, 0.124, 0.138, 0.055, 'black', 0.5), mask('black')],
    weapon: machete(),
  })
export const shooter = () =>
  person({ coat: 'yellow', trousers: 'olive_dark', hat: helmet('olive_dark'), gear: pouches('wood_dark'), rifle: boltRifle })
export const brute = () =>
  person({
    coat: 'orange',
    trousers: 'wood_dark',
    hands: 'black',
    hat: [...helmet('iron'), mask('iron')],
    gear: [...plateCarrier('iron', 'steel'), ...spread([-0.23, 0.23], (x) => box(x, 0, 1.3, 0.2, 0.28, 0.1, 'iron', [0.7, 0.8]))],
    weapon: maul(),
  })
export const boss = () =>
  person({
    coat: 'black',
    trousers: 'black',
    hat: cap('black'),
    long: true,
    moustache: true,
    gear: [
      box(0, -0.14, 1.12, 0.1, 0.02, 0.08, 'gold'),
      box(0, 0, 1.25, 0.46, 0.2, 0.04, 'red'),
      ...spread([-0.22, 0.22], (x) => box(x, 0, 1.38, 0.16, 0.2, 0.05, 'gold')),
      box(0, 0.17, 0.45, 0.4, 0.03, 0.88, 'red', [0.8, 1]),
    ],
    weapon: greatsword(),
  })
