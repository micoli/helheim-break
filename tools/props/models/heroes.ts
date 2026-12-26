import { cloak, eyes, furCollar, hood, pads, robe } from '../gear.ts'
import { box, cyl, oval, spread } from '../kit.ts'
import { limb } from '../organic.ts'
import { person } from '../person.ts'

export const scout = () =>
  person({
    coat: 'green',
    trousers: 'wood_dark',
    hands: 'black',
    hair: 'orange',
    woman: true,
    hat: hood('leaf_dark'),
    gear: [
      ...cloak('leaf_dark', 0.5),
      ...spread([-0.1, 0.1], (x) => box(x, -0.13, 0.84, 0.05, 0.04, 0.12, 'wood')),
      box(0, -0.145, 1.31, 0.06, 0.04, 0.06, 'gold'),
    ],
  })
export const hunter = () =>
  person({
    coat: 'wood',
    trousers: 'olive_dark',
    hands: 'wood_dark',
    hair: 'black',
    hat: [
      oval(0, 0, 1.58, 0.135, 0.145, 0.09, 'olive', 0.6, 8),
      limb(
        [
          [0.12, 0, 1.6, 0.02],
          [0.16, 0.1, 1.68, 0.03],
          [0.17, 0.22, 1.72, 0.003],
        ],
        'red',
        4,
      ),
    ],
    gear: [
      ...furCollar('khaki'),
      cyl(-0.1, 0.21, 0.92, 0.07, 0.46, 'wood_dark', 7, 0.08),
      ...spread([-0.13, -0.09, -0.06], (x, i) => box(x, 0.2 + (i % 2) * 0.04, 1.36, 0.035, 0.012, 0.16, i % 2 ? 'red' : 'white')),
      box(0.04, -0.145, 0.95, 0.06, 0.02, 0.4, 'wood_dark'),
    ],
  })
export const volva = () =>
  person({
    coat: 'navy',
    trousers: 'black',
    hair: 'snow',
    woman: true,
    hat: [
      oval(0, 0.012, 1.585, 0.132, 0.14, 0.03, 'gold', 1, 8),
      ...spread([-0.09, -0.03, 0.03, 0.09], (x) => box(x, 0.12, 1.56, 0.045, 0.015, 0.25, 'white', [0.3, 1])),
      ...eyes('screen'),
    ],
    gear: [
      ...cloak('blue', 1),
      ...pads('white', 0.1),
      ...spread([-0.07, 0, 0.07], (x) => box(x, -0.15, 1.24 - (x ? 0 : 0.04), 0.035, 0.03, 0.05, 'gold')),
    ],
    robe: [robe('navy', 0.2, 0.29), oval(0, 0, 0.2, 0.295, 0.26, 0.06, 'gold', 0.97)],
  })
