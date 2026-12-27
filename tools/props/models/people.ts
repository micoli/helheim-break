import { blade, maul } from '../blades.ts'
import { beard, eyes, furCollar, hood, hornedBy, pads, rags, robe } from '../gear.ts'
import { ball, box, cyl, oval, spread } from '../kit.ts'
import { limb } from '../organic.ts'
import { person } from '../person.ts'
import { crossbow } from '../rifles.ts'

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
  })

// The dead at the gates of Helheim.
export const rusher = () =>
  person({
    coat: 'red',
    trousers: 'wood_dark',
    skin: 'stone',
    hair: 'black',
    hat: [
      ...eyes('alert'),
      // Lank hair, down to the shoulders.
      ...spread([-1, 1], (side) => box(side * 0.12, -0.02, 1.27, 0.05, 0.13, 0.33, 'black', [0.8, 1])),
      box(0, 0.12, 1.2, 0.24, 0.05, 0.4, 'black', [0.85, 1]),
    ],
    gear: [
      // Bare ribs, through a torn tunic.
      box(0, -0.135, 1, 0.24, 0.04, 0.3, 'black', [1.1, 1]),
      box(0, -0.155, 1, 0.03, 0.03, 0.3, 'cream'),
      ...spread([1.03, 1.12, 1.21], (z) => spread([-0.065, 0.065], (x) => box(x, -0.152, z, 0.09, 0.03, 0.035, 'cream'))),
      ball(-0.24, 0, 1.37, 0.12, 'iron', 6),
      oval(0, 0, 0.92, 0.19, 0.142, 0.04, 'wood_dark'),
    ],
    robe: rags('red', 0.55),
    weapon: blade('iron', 0.4, true),
  })
export const shooter = () =>
  person({
    coat: 'yellow',
    trousers: 'olive_dark',
    skin: 'stone',
    hands: 'stone',
    hat: [...hood('olive_dark', 0.16), ...eyes('alert')],
    gear: [
      oval(0, 0.01, 1.28, 0.235, 0.175, 0.12, 'olive_dark', 0.62, 8),
      cyl(0.1, 0.2, 0.92, 0.07, 0.46, 'wood_dark', 7),
      ...spread([[0.07, 0.18], [0.13, 0.19], [0.1, 0.23]] as const, ([x, y]) => [cyl(x, y, 1.36, 0.01, 0.16, 'wood_light', 4), box(x, y, 1.46, 0.035, 0.035, 0.09, 'cream')]), // biome-ignore format: a table
    ],
    robe: [robe('yellow', 0.5, 0.23)],
    rifle: crossbow('wood_dark', 'iron', 'steel'),
  })
export const brute = () =>
  person({
    coat: 'orange',
    trousers: 'wood_dark',
    skin: 'stone',
    hands: 'stone',
    hat: [
      oval(0, 0, 1.56, 0.145, 0.155, 0.07, 'iron', 0.95, 8),
      oval(0, 0, 1.63, 0.138, 0.147, 0.09, 'iron', 0.4, 8),
      box(0, -0.15, 1.47, 0.035, 0.03, 0.13, 'iron'),
      ...eyes('alert'),
      ...hornedBy('cream', 0.32, 0.22),
      ...beard('field_grey', 0.26),
    ],
    gear: [
      ...furCollar('wood_dark'),
      ...pads('iron', 0.14),
      ...spread([-1, 1], (side) => limb([[side * 0.15, -0.12, 1.3, 0.03], [0, -0.17, 1.1, 0.03], [side * -0.15, -0.13, 0.92, 0.03]], 'wood_dark', 4)), // biome-ignore format: stations
      oval(0, 0, 0.86, 0.2, 0.155, 0.1, 'iron'),
    ],
    robe: rags('wood_dark', 0.5, 0.22),
    weapon: maul(),
  })
