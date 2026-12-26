import { machete, maul, sword } from '../blades.ts'
import { helmet, mask, plateCarrier, pouches } from '../gear.ts'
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
