import type { BeastMoves, BeastShape, HoundMoves } from './beastClips.ts'

// biome-ignore-start format: one gesture to a line reads as a storyboard
export const HOUNDS: Record<string, HoundMoves> = {
  garm: {
    idle: { steps: [{ stance: 'prowl', seconds: 4 }] },
    move: { steps: [{ stance: 'prowl', gait: 'walk', seconds: 1.1 }] },
    bite: {
      steps: [
        { stance: 'snarl', seconds: 0.6 },
        { stance: 'bite', seconds: 0.45, from: 0.2 },
        { stance: 'pant', seconds: 0.8 },
      ],
    },
    leap: {
      steps: [
        { stance: 'crouch', seconds: 0.6 },
        { stance: 'leap', seconds: 0.5 },
        { stance: 'land', seconds: 0.5 },
        { stance: 'pant', seconds: 0.6 },
      ],
    },
    rush: {
      steps: [
        { stance: 'scrape', seconds: 0.9 },
        { stance: 'gallop', gait: 'run', seconds: 1, steps: 2 },
        { stance: 'pant', seconds: 0.7 },
      ],
    },
    whirl: {
      steps: [
        { stance: 'coil', seconds: 0.6 },
        { stance: 'spin', seconds: 0.6, turns: 1 },
        { stance: 'pant', seconds: 0.7 },
      ],
    },
    howl: {
      steps: [
        { stance: 'inhale', seconds: 0.8 },
        { stance: 'howl', seconds: 1.4 },
      ],
    },
  },
  'garm-unbound': {
    idle: { fierce: true, steps: [{ stance: 'prowl', seconds: 2.5 }] },
    move: { fierce: true, steps: [{ stance: 'prowl', gait: 'run', seconds: 0.6 }] },
    'tearing-bites': {
      fierce: true,
      steps: [
        { stance: 'snarl', seconds: 0.45 },
        { stance: 'bite', seconds: 0.35, from: 0.2 },
        { stance: 'snarl', seconds: 0.25, from: 0.6 },
        { stance: 'bite', seconds: 0.35, from: 0.2 },
        { stance: 'snarl', seconds: 0.25, from: 0.6 },
        { stance: 'bite', seconds: 0.45, from: 0.2 },
        { stance: 'pant', seconds: 0.6 },
      ],
    },
    'three-leaps': {
      fierce: true,
      steps: [
        { stance: 'crouch', seconds: 0.5 },
        { stance: 'leap', seconds: 0.4 },
        { stance: 'land', seconds: 0.2, to: 0.4 },
        { stance: 'leap', seconds: 0.4 },
        { stance: 'land', seconds: 0.2, to: 0.4 },
        { stance: 'leap', seconds: 0.5 },
        { stance: 'land', seconds: 0.6 },
      ],
    },
    'burning-whirl': {
      fierce: true,
      steps: [
        { stance: 'coil', seconds: 0.5 },
        { stance: 'spin', seconds: 1.3, turns: 3 },
        { stance: 'roar', seconds: 0.8 },
      ],
    },
    'ember-howl': {
      fierce: true,
      steps: [
        { stance: 'inhale', seconds: 0.6 },
        { stance: 'howl', seconds: 1 },
        { stance: 'roar', seconds: 1 },
      ],
    },
  },
  whelp: {
    idle: {
      steps: [
        { stance: 'prowl', seconds: 1.6 },
        { stance: 'scrape', seconds: 0.9, to: 0.4 },
        { stance: 'prowl', seconds: 0.8 },
      ],
    },
    move: { steps: [{ stance: 'prowl', gait: 'run', seconds: 0.5 }] },
    snap: {
      steps: [
        { stance: 'snarl', seconds: 0.35 },
        { stance: 'bite', seconds: 0.35, from: 0.2 },
        { stance: 'prowl', seconds: 0.3 },
      ],
    },
    pounce: {
      steps: [
        { stance: 'crouch', seconds: 0.5 },
        { stance: 'leap', seconds: 0.45 },
        { stance: 'land', seconds: 0.4 },
      ],
    },
    yelp: {
      steps: [
        { stance: 'stagger', seconds: 0.9 },
        { stance: 'pant', seconds: 0.5 },
      ],
    },
  },
}

const wings = (x: number, y: number, z: number): NonNullable<BeastShape['bones']> => ({ 'wing-left': [x, y, z], 'wing-right': [x, -y, -z] })
const tips = (x: number, y: number, z: number): NonNullable<BeastShape['bones']> => ({
  'wing-tip-left': [x, y, z],
  'wing-tip-right': [x, -y, -z],
})
const arms = (x: number, z = 0): NonNullable<BeastShape['bones']> => ({ 'arm-left': [x, 0, z], 'arm-right': [x, 0, -z] })
const legs = (x: number): NonNullable<BeastShape['bones']> => ({
  'leg-left': [x, 0, 0],
  'leg-right': [x, 0, 0],
  'talons-left': [-x, 0, 0],
  'talons-right': [-x, 0, 0],
})
// Each joint a little after the one before.
const tail = (a: number, b: number, c: number): NonNullable<BeastShape['bones']> => ({
  'tail-1': [0, a, 0],
  'tail-2': [0, b, 0],
  'tail-3': [0, c, 0],
})

const REARED: BeastShape = {
  bones: {
    chest: [-0.25, 0, 0],
    neck: [-0.3, 0, 0],
    nape: [-0.25, 0, 0],
    head: [0.45, 0, 0],
    jaw: [0.5, 0, 0],
    ...wings(-0.2, 0, 0.35),
    ...arms(-0.5, 0.2),
  },
}
const STRUCK: BeastShape = {
  bones: {
    chest: [0.25, 0, 0],
    neck: [0.65, 0, 0],
    nape: [0.45, 0, 0],
    head: [-0.75, 0, 0],
    jaw: [0, 0, 0],
    ...wings(0.5, 0, 0.1),
    ...arms(0.2),
  },
  ahead: 0.6,
}
const HEADLONG: BeastShape = {
  bones: { neck: [0.7, 0, 0], nape: [0.6, 0, 0], head: [0.3, 0, 0], ...wings(1.1, 0.4, -0.7), ...arms(0.9) },
  pitch: 0.9,
  rise: -4.5,
  ahead: 0.8,
}

const DRAGON: BeastMoves = {
  idle: {
    seconds: 3.6,
    keys: [
      [0, {}],
      [
        0.25,
        { bones: { neck: [0.06, 0.15, 0], nape: [0, 0.15, 0], head: [0, 0.1, 0.08], ...tail(0.12, 0.05, -0.1), ...wings(0, 0, 0.08) } },
      ],
      [0.5, { bones: { neck: [0.02, 0, 0], jaw: [0.15, 0, 0], ...tail(0, -0.12, -0.2) } }],
      [
        0.75,
        {
          bones: { neck: [0.06, -0.15, 0], nape: [0, -0.15, 0], head: [0, -0.1, -0.08], ...tail(-0.12, -0.05, 0.15), ...wings(0, 0, 0.08) },
        },
      ],
      [1, {}],
    ],
  },
  move: {
    seconds: 1.4,
    keys: [
      [
        0,
        {
          bones: {
            chest: [0.05, 0.12, 0],
            neck: [0.15, -0.12, 0],
            ...tail(0.25, -0.35, 0.3),
            'arm-left': [-0.45, 0, 0],
            'arm-right': [0.4, 0, 0],
          },
        },
      ],
      [
        0.5,
        {
          bones: {
            chest: [0.05, -0.12, 0],
            neck: [0.15, 0.12, 0],
            ...tail(-0.25, 0.35, -0.3),
            'arm-left': [0.4, 0, 0],
            'arm-right': [-0.45, 0, 0],
          },
        },
      ],
      [
        1,
        {
          bones: {
            chest: [0.05, 0.12, 0],
            neck: [0.15, -0.12, 0],
            ...tail(0.25, -0.35, 0.3),
            'arm-left': [-0.45, 0, 0],
            'arm-right': [0.4, 0, 0],
          },
        },
      ],
    ],
  },
  dive: {
    seconds: 1.4,
    keys: [
      [0, {}],
      [0.35, { ...REARED, rise: 0.4 }],
      [0.8, HEADLONG],
      [1, HEADLONG],
    ],
  },
  emerge: {
    seconds: 1.5,
    keys: [
      [0, { ...REARED, pitch: -0.7, rise: -4.5 }],
      [0.25, { ...REARED, pitch: -0.7, rise: -4.5 }],
      [0.5, { ...REARED, pitch: -0.45, rise: 0.7 }],
      [0.68, { ...STRUCK, ahead: 0 }],
      [1, {}],
    ],
  },
}

export const BEASTS: Record<string, BeastMoves> = {
  nidhogg: {
    ...DRAGON,
    bite: {
      seconds: 1.4,
      keys: [
        [0, {}],
        [0.3, REARED],
        [0.48, REARED],
        [0.58, STRUCK],
        [0.75, STRUCK],
        [1, {}],
      ],
    },
    'venom-spit': {
      seconds: 1.7,
      keys: [
        [0, {}],
        [0.3, { ...REARED, bones: { ...REARED.bones, jaw: [0, 0, 0], head: [0.2, 0, 0] } }],
        [0.45, { bones: { neck: [0.35, 0.45, 0], nape: [0.2, 0.2, 0], head: [-0.4, 0, 0], jaw: [0.75, 0, 0], ...wings(0.2, 0, 0.3) } }],
        [0.75, { bones: { neck: [0.35, -0.45, 0], nape: [0.2, -0.2, 0], head: [-0.4, 0, 0], jaw: [0.75, 0, 0], ...wings(0.2, 0, 0.3) } }],
        [1, {}],
      ],
    },
    'tail-sweep': {
      seconds: 1.8,
      keys: [
        [0, {}],
        [0.3, { yaw: 0.6, bones: { ...tail(0.5, 0.4, 0.4), neck: [0.2, -0.4, 0] } }],
        [0.42, { yaw: 0.65, bones: { ...tail(0.55, 0.4, 0.4), neck: [0.2, -0.4, 0] } }],
        [0.75, { yaw: -6.28, bones: { ...tail(-0.6, -0.4, -0.3), neck: [0.3, 0.3, 0], jaw: [0.4, 0, 0] } }],
        [1, { yaw: -6.28 }],
      ],
    },
  },
  'nidhogg-gorged': {
    ...DRAGON,
    move: { seconds: 1.9, keys: DRAGON.move!.keys },
    'gulping-bites': {
      seconds: 1.9,
      keys: [
        [0, {}],
        [0.2, REARED],
        [0.3, STRUCK],
        [0.42, REARED],
        [0.52, { ...STRUCK, ahead: 0.9 }],
        [0.66, { bones: { neck: [-0.45, 0, 0], nape: [-0.4, 0, 0], head: [-0.2, 0, 0], jaw: [0.3, 0, 0] }, ahead: 0.6 }],
        [0.8, { bones: { neck: [-0.3, 0, 0], nape: [-0.2, 0, 0], head: [0, 0, 0] }, ahead: 0.3 }],
        [1, {}],
      ],
    },
    'venom-rain': {
      seconds: 2.2,
      keys: [
        [0, {}],
        [0.25, { bones: { chest: [0.15, 0, 0], neck: [0.5, 0, 0], head: [0.1, 0, 0] } }],
        [
          0.45,
          {
            bones: {
              chest: [-0.3, 0, 0],
              neck: [-0.45, 0.2, 0],
              nape: [-0.5, 0, 0],
              head: [-0.5, 0, 0],
              jaw: [0.8, 0, 0],
              ...wings(-0.3, 0, 0.5),
            },
          },
        ],
        [
          0.78,
          {
            bones: {
              chest: [-0.3, 0, 0],
              neck: [-0.45, -0.2, 0],
              nape: [-0.5, 0, 0],
              head: [-0.5, 0, 0],
              jaw: [0.8, 0, 0],
              ...wings(-0.3, 0, 0.4),
            },
          },
        ],
        [1, {}],
      ],
    },
    'belly-crash': {
      seconds: 1.7,
      keys: [
        [0, {}],
        [0.35, { ...REARED, rise: 0.9, pitch: -0.35 }],
        [0.48, { ...REARED, rise: 1.1, pitch: -0.3 }],
        [
          0.56,
          {
            bones: {
              chest: [0.15, 0, 0],
              neck: [0.5, 0, 0],
              head: [-0.4, 0, 0],
              jaw: [0.4, 0, 0],
              ...wings(0.3, 0, -0.5),
              ...arms(0, 0.6),
            },
            rise: -0.12,
          },
        ],
        [
          0.75,
          { bones: { chest: [0.1, 0, 0], neck: [0.4, 0, 0], head: [-0.4, 0, 0], ...wings(0.3, 0, -0.4), ...arms(0, 0.5) }, rise: -0.12 },
        ],
        [1, {}],
      ],
    },
  },
  hraesvelg: {
    idle: {
      seconds: 3.2,
      keys: [
        [0, {}],
        [0.12, { bones: { head: [0, 0.6, 0.2] } }],
        [0.4, { bones: { head: [0, 0.6, 0.2], body: [0.03, 0, 0], ...wings(0, 0, -0.08) } }],
        [0.5, { bones: { head: [0.1, -0.5, -0.2] } }],
        [0.85, { bones: { head: [0.1, -0.5, -0.2], ...wings(0, 0, -0.08) } }],
        [1, {}],
      ],
    },
    move: {
      seconds: 0.9,
      keys: [
        [0, { bones: { body: [0.1, 0, 0], ...legs(0.3) } }],
        [0.4, { rise: 0.6, bones: { body: [0.05, 0, 0], ...legs(-0.4), ...wings(0, 0, -0.5), ...tips(0, 0, -0.3) } }],
        [0.75, { rise: 0.25, bones: { ...legs(-0.2), ...wings(0, 0, 0.4), ...tips(0, 0, 0.3) } }],
        [1, { bones: { body: [0.1, 0, 0], ...legs(0.3) } }],
      ],
    },
    fly: {
      seconds: 1.1,
      keys: [
        [0, { rise: 2.2, bones: { body: [0.5, 0, 0], neck: [-0.3, 0, 0], ...legs(0.9), ...wings(0, 0, 0.6), ...tips(0, 0, 0.35) } }],
        [0.5, { rise: 2.6, bones: { body: [0.5, 0, 0], neck: [-0.3, 0, 0], ...legs(0.9), ...wings(0, 0, -0.75), ...tips(0, 0, -0.5) } }],
        [1, { rise: 2.2, bones: { body: [0.5, 0, 0], neck: [-0.3, 0, 0], ...legs(0.9), ...wings(0, 0, 0.6), ...tips(0, 0, 0.35) } }],
      ],
    },
    gust: {
      seconds: 2,
      keys: [
        [0, {}],
        [0.25, { bones: { body: [-0.35, 0, 0], neck: [-0.1, 0, 0], ...wings(-0.3, 0.6, 0.5), ...tips(0, 0.3, 0.3) } }],
        [0.38, { bones: { body: [-0.38, 0, 0], ...wings(-0.3, 0.65, 0.5), ...tips(0, 0.3, 0.3) } }],
        [0.5, { bones: { body: [0.35, 0, 0], neck: [-0.3, 0, 0], beak: [0.5, 0, 0], ...wings(0.4, -1, -0.3), ...tips(0.2, -0.6, 0) } }],
        [0.64, { bones: { body: [-0.3, 0, 0], ...wings(-0.3, 0.6, 0.45), ...tips(0, 0.3, 0.3) } }],
        [0.76, { bones: { body: [0.35, 0, 0], neck: [-0.3, 0, 0], beak: [0.5, 0, 0], ...wings(0.4, -1, -0.3), ...tips(0.2, -0.6, 0) } }],
        [1, {}],
      ],
    },
    'talon-dive': {
      seconds: 2,
      keys: [
        [0, {}],
        [0.2, { rise: -0.05, bones: { body: [0.2, 0, 0], ...wings(0, 0, 0.5) } }],
        [0.4, { rise: 3.6, bones: { body: [0.1, 0, 0], ...wings(0, 0, -0.5), ...legs(0.4) } }],
        [0.5, { rise: 3.8, bones: { body: [0.9, 0, 0], neck: [-0.4, 0, 0], ...wings(0, 0.7, 0.3), ...tips(0, 0.8, 0) } }],
        [
          0.65,
          {
            rise: 0.1,
            ahead: 1.2,
            bones: { body: [-0.35, 0, 0], beak: [0.5, 0, 0], ...legs(-0.8), ...wings(0, 0, 0.7), ...tips(0, 0, 0.3) },
          },
        ],
        [0.8, { ahead: 1.2, bones: { body: [0.15, 0, 0], ...wings(0, 0, 0.2) } }],
        [1, {}],
      ],
    },
    'feather-rain': {
      seconds: 1.8,
      keys: [
        [0, {}],
        [0.25, { bones: { body: [-0.2, 0, 0], ...wings(0, 0.9, 0), ...tips(0, 1, 0) } }],
        [0.42, { bones: { body: [-0.2, 0, 0], ...wings(0, 0.95, 0), ...tips(0, 1.05, 0) } }],
        [0.52, { bones: { body: [0.15, 0, 0], beak: [0.6, 0, 0], ...wings(-0.6, -0.3, 0.55), ...tips(-0.4, -0.3, 0.3) } }],
        [0.78, { bones: { body: [0.12, 0, 0], beak: [0.5, 0, 0], ...wings(-0.6, -0.25, 0.5), ...tips(-0.4, -0.3, 0.3) } }],
        [1, {}],
      ],
    },
    screech: {
      seconds: 1.7,
      keys: [
        [0, {}],
        [0.25, { bones: { body: [0.25, 0, 0], neck: [0.5, 0, 0], head: [0.2, 0, 0], ...wings(0, 0.3, -0.2) } }],
        [0.42, { bones: { body: [-0.2, 0, 0], neck: [-0.35, 0, 0], head: [-0.4, 0, 0], beak: [0.75, 0, 0], ...wings(-0.2, 0, 0.4) } }],
        [0.8, { bones: { body: [-0.22, 0, 0], neck: [-0.35, 0.1, 0], head: [-0.4, 0, 0.15], beak: [0.7, 0, 0], ...wings(-0.2, 0, 0.45) } }],
        [1, {}],
      ],
    },
  },
}
// biome-ignore-end format: one gesture to a line reads as a storyboard
