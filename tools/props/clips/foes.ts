import type { Key, Manner, Shape } from './personClips.ts'

// Shared by most gestures: the left foot ahead, the weight low, or both feet square.
const LUNGE = [0.7, 0.8, -0.45, 0.4] as const
const WIDE = [0.45, 0.8, 0.35, 0.8] as const
const KNEEL = [1.25, 1.4, -0.1, 1.55] as const
const REAR = [0.05, 0.35, -0.35, 0.35] as const

const BLADE: Shape = { right: [-0.3, 0.12, 0.2, 0.6], left: [0.26, 0.18, 0.24] }
const BOW: Shape = { hold: [[-0.15, 0.26, 0.2], [0.18, -0.25, 1]] } // biome-ignore format: a hold
const AIM: Shape = { hold: [[-0.12, 0.5, 0.2], [0.02, 0, 1]], torso: [0.04, 0, 0], head: [0.05, 0, -0.12] } // biome-ignore format: a hold

// Draws back, holds for the time of a warning, strikes, then comes back.
const strike = (wind: Shape, hit: Shape, rest: Shape = {}): Key[] => [[0, {}], [0.28, wind], [0.45, wind], [0.56, hit], [0.72, hit], [0.86, rest], [1, {}]] // biome-ignore format: keys
// Takes aim, shoots, and is pushed back by it.
const shoot = (aim: Shape, kick: Shape): Key[] => [[0, {}], [0.25, aim], [0.55, aim], [0.6, kick], [0.72, aim], [1, {}]] // biome-ignore format: keys
const loop = (...shapes: Shape[]): Key[] => [[0, {}], ...shapes.map((shape, i): Key => [(i + 1) / (shapes.length + 1), shape]), [1, {}]]
const breath = (shape: Shape): Key[] => loop(shape)

const overhead = (depth = 1): [Shape, Shape] => [
  { legs: REAR, torso: [-0.25, -0.3, 0], head: [0.15, 0.1, 0], right: [-0.2, 0.95, -0.12, 0.6], left: [0, 0.88, -0.05, 0.6] },
  {
    legs: LUNGE,
    torso: [0.45 + depth * 0.1, 0.15, 0],
    head: [-0.3, 0, 0],
    right: [0, 0.08, 0.5, 0.6],
    left: [0.06, 0.12, 0.46, 0.6],
    ahead: 0.15 * depth,
  },
]
const sideways = (reach = 1): [Shape, Shape] => [
  { legs: WIDE, torso: [0.1, -0.75, 0], head: [0, 0.6, 0], right: [-0.5, 0.38, -0.2, 0.7], left: [0.05, 0.38, 0.3] },
  {
    legs: LUNGE,
    torso: [0.25, 0.75, 0],
    head: [-0.1, -0.5, 0],
    right: [0.25, 0.26, 0.46, 0.7],
    left: [0.35, 0.25, -0.1],
    ahead: 0.12 * reach,
  },
]
const [HIGH, DOWN] = overhead()
const [COILED, SWUNG] = sideways()

// biome-ignore-start format: one gesture to a line reads as a storyboard
export const FOES: Record<string, Manner> = {
  // The gates of Helheim.
  rusher: {
    ready: { ...BLADE, torso: [0.2, 0, 0], head: [-0.15, 0, 0], legs: [0.35, 0.6, 0.1, 0.5] },
    idle: {
      seconds: 1.6,
      keys: loop({ torso: [0.26, 0.15, 0], right: [-0.34, 0.2, 0.24, 0.6] }, { torso: [0.2, -0.15, 0], right: [-0.28, 0.08, 0.26, 0.6] }),
    },
    gait: { kind: 'run', seconds: 0.55 },
    moves: {
      slash: { seconds: 0.9, keys: strike(COILED, SWUNG) },
      'leaping-cut': {
        seconds: 1.1,
        keys: [
          [0, {}],
          [0.3, { legs: [0.9, 1.5, 0.7, 1.5], torso: [0.5, 0, 0] }],
          [0.5, { ...HIGH, legs: [1.1, 1.3, -0.5, 0.9], lift: 0.55, ahead: 0.4 }],
          [0.64, { ...DOWN, legs: [0.95, 1.4, -0.3, 1.1], ahead: 0.8 }],
          [0.8, { ...DOWN, ahead: 0.8 }],
          [1, {}],
        ],
      },
    },
  },
  shooter: {
    ready: BOW,
    idle: { seconds: 3, keys: loop({ head: [0, 0.5, 0], torso: [0, 0.15, 0] }, {}, { head: [0, -0.5, 0], torso: [0, -0.15, 0] }) },
    gait: { kind: 'walk', seconds: 0.95 },
    moves: {
      shot: { seconds: 1.4, keys: shoot(AIM, { ...AIM, torso: [-0.12, 0, 0], ahead: -0.06 }) },
      reload: {
        seconds: 1.5,
        keys: [
          [0, {}],
          [
            0.2,
            {
              hold: [
                [-0.1, 0.12, 0.25],
                [0.2, 0.7, 0.6],
              ],
              head: [0.35, 0, 0],
            },
          ],
          [
            0.4,
            {
              hold: [
                [-0.1, 0.12, 0.25],
                [0.2, 0.7, 0.6],
              ],
              head: [0.35, 0, 0],
              left: [0.02, 0.1, 0.32],
            },
          ],
          [
            0.6,
            {
              hold: [
                [-0.1, 0.12, 0.25],
                [0.2, 0.7, 0.6],
              ],
              head: [0.35, 0, 0],
              left: [0.08, 0.42, 0.42],
            },
          ],
          [
            0.8,
            {
              hold: [
                [-0.1, 0.12, 0.25],
                [0.2, 0.7, 0.6],
              ],
              left: [0.02, 0.1, 0.32],
            },
          ],
          [1, {}],
        ],
      },
    },
  },
  brute: {
    ready: { ...BLADE, torso: [0.12, 0, 0], legs: [0.3, 0.45, 0.2, 0.45], apart: 0.18, right: [-0.38, 0.05, 0.16, 0.6] },
    idle: { seconds: 2.6, keys: loop({ torso: [0.18, 0, 0.05], head: [0, 0.2, 0] }, { torso: [0.12, 0, -0.05], head: [0, -0.2, 0] }) },
    gait: { kind: 'walk', seconds: 1.15, sway: 0.09 },
    moves: {
      'ground-slam': { seconds: 1.6, keys: strike(HIGH, DOWN) },
      'shoulder-rush': {
        seconds: 1.3,
        keys: [
          [0, {}],
          [0.3, { legs: REAR, torso: [0.2, -0.5, 0], ahead: -0.2 }],
          [0.5, { legs: LUNGE, torso: [0.6, 0.6, 0], head: [-0.4, -0.5, 0], left: [0.1, 0.35, 0.3], ahead: 0.9 }],
          [0.72, { legs: LUNGE, torso: [0.7, 0.7, 0], head: [-0.4, -0.5, 0], left: [0.1, 0.35, 0.3], ahead: 1.1 }],
          [1, {}],
        ],
      },
    },
  },

  // Gjallarbrú.
  'shield-bearer': {
    ready: {
      isShielded: true,
      legs: [0.4, 0.6, 0, 0.5],
      torso: [0.1, -0.35, 0],
      head: [0, 0.35, 0],
      left: [0.02, 0.3, 0.4, 0.9],
      right: [-0.36, 0.1, 0, 0.7],
    },
    idle: { seconds: 2.4, keys: breath({ left: [0.02, 0.36, 0.41, 0.9], head: [0, 0.45, 0] }) },
    gait: { kind: 'walk', seconds: 1.05, swing: 0.03 },
    moves: {
      'shield-bash': {
        seconds: 1,
        keys: strike(
          { legs: REAR, torso: [-0.05, 0.4, 0], left: [0.25, 0.32, 0.12, 0.9], ahead: -0.12 },
          { legs: LUNGE, torso: [0.25, -0.6, 0], left: [-0.05, 0.36, 0.52, 0.9], ahead: 0.35 },
        ),
      },
      brace: {
        seconds: 1.8,
        keys: [
          [0, {}],
          [0.2, { legs: KNEEL, torso: [0.25, -0.4, 0], left: [0, 0.42, 0.38, 1], head: [0.1, 0.4, 0] }],
          [0.5, { legs: KNEEL, torso: [0.18, -0.45, 0], left: [0, 0.4, 0.34, 1], head: [0.1, 0.4, 0], ahead: -0.08 }],
          [0.8, { legs: KNEEL, torso: [0.25, -0.4, 0], left: [0, 0.42, 0.38, 1], head: [0.1, 0.4, 0] }],
          [1, {}],
        ],
      },
      'low-stab': {
        seconds: 1,
        keys: strike(
          { right: [-0.4, 0.15, -0.3, 0.6] },
          { legs: LUNGE, torso: [0.35, 0.2, 0], right: [-0.1, 0.12, 0.55, 0.3], aim: [0.1, 0, 1], ahead: 0.2 },
        ),
      },
    },
  },
  oathbreaker: {
    ready: { right: [-0.3, 0, 0.1, 0.3], left: [0.24, 0.02, 0.1], torso: [0.3, 0.1, 0.12], head: [0.1, 0, 0.35] },
    idle: {
      seconds: 3.2,
      keys: loop({ head: [0.3, 0.2, 0.45], torso: [0.36, 0.1, 0.16] }, { head: [-0.1, -0.2, 0.2], left: [0.08, 0.46, 0.16] }),
    },
    gait: { kind: 'walk', seconds: 1, limp: 0.55, sway: 0.14 },
    moves: {
      'stumbling-cut': {
        seconds: 1.2,
        keys: strike(
          { ...COILED, torso: [-0.1, -0.7, 0.2], legs: REAR },
          { ...SWUNG, torso: [0.6, 0.9, 0.2], ahead: 0.45 },
          { torso: [0.7, 0.4, 0.2], legs: [0.6, 1, -0.2, 0.7], ahead: 0.45 },
        ),
      },
      plead: {
        seconds: 2.4,
        keys: [
          [0, {}],
          [
            0.25,
            { legs: [0.1, 1.6, 0.1, 1.6], torso: [0.3, 0, 0], left: [0.08, 0.35, 0.42], right: [-0.1, 0.32, 0.42], head: [-0.4, 0, 0] },
          ],
          [
            0.5,
            { legs: [0.1, 1.6, 0.1, 1.6], torso: [0.6, 0, 0], left: [0.05, 0.42, 0.36], right: [-0.05, 0.42, 0.36], head: [0.4, 0, 0] },
          ],
          [
            0.75,
            { legs: [0.1, 1.6, 0.1, 1.6], torso: [0.3, 0, 0], left: [0.08, 0.35, 0.42], right: [-0.1, 0.32, 0.42], head: [-0.4, 0, 0] },
          ],
          [1, {}],
        ],
      },
    },
  },
  'bridge-watcher': {
    ready: { ...BOW, torso: [-0.04, 0, 0] },
    idle: {
      seconds: 4,
      keys: loop(
        { torso: [-0.04, 0.45, 0], head: [0, 0.35, 0] },
        { torso: [-0.04, 0.45, 0], head: [0, 0.35, 0] },
        { torso: [-0.04, -0.45, 0], head: [0, -0.35, 0] },
        { torso: [-0.04, -0.45, 0], head: [0, -0.35, 0] },
      ),
    },
    gait: { kind: 'walk', seconds: 1.05 },
    moves: {
      'aimed-shot': {
        seconds: 1.7,
        keys: shoot({ ...AIM, legs: [0.4, 0.4, -0.3, 0.2] }, { ...AIM, legs: [0.3, 0.4, -0.35, 0.3], torso: [-0.15, 0, 0], ahead: -0.08 }),
      },
      'who-goes-there': {
        seconds: 2,
        keys: [
          [0, {}],
          [0.2, { left: [0.2, 0.62, 0.5], torso: [0, 0.2, 0] }],
          [0.45, { left: [0.2, 0.66, 0.52], torso: [0.05, 0.2, 0], legs: LUNGE }],
          [0.7, { left: [0.2, 0.62, 0.5], torso: [0, 0.2, 0], legs: LUNGE }],
          [1, {}],
        ],
      },
    },
  },

  // Náströnd.
  'venom-rusher': {
    ready: {
      legs: [0.7, 1.2, 0.4, 1.1],
      torso: [0.5, 0, 0],
      head: [-0.5, 0, 0],
      right: [-0.36, 0.2, 0.36, 0.9],
      left: [0.36, 0.2, 0.36, 0.9],
    },
    idle: {
      seconds: 1.4,
      keys: loop({ torso: [0.5, 0.25, 0.1], head: [-0.5, 0.2, 0.25] }, { torso: [0.5, -0.25, -0.1], head: [-0.5, -0.2, -0.25] }),
    },
    gait: { kind: 'run', seconds: 0.48, sway: 0.18, swing: 0.16 },
    moves: {
      'double-claw': {
        seconds: 1,
        keys: [
          [0, {}],
          [0.25, { right: [-0.5, 0.75, 0, 0.9], torso: [0.2, -0.5, 0] }],
          [0.4, { right: [0.15, 0.1, 0.45, 0.9], left: [0.5, 0.75, 0, 0.9], torso: [0.5, 0.5, 0], ahead: 0.25 }],
          [0.58, { right: [-0.3, 0.1, 0, 0.9], left: [-0.15, 0.1, 0.45, 0.9], torso: [0.6, -0.5, 0], ahead: 0.5 }],
          [0.74, { left: [-0.15, 0.1, 0.45, 0.9], torso: [0.6, -0.4, 0], ahead: 0.5 }],
          [1, {}],
        ],
      },
      spit: {
        seconds: 1.3,
        keys: strike(
          { torso: [-0.35, 0, 0], head: [-0.6, 0, 0], right: [-0.45, 0.2, -0.2, 0.9], left: [0.45, 0.2, -0.2, 0.9] },
          { torso: [0.75, 0, 0], head: [-0.35, 0, 0], right: [-0.45, 0.15, -0.3, 0.9], left: [0.45, 0.15, -0.3, 0.9], ahead: 0.15 },
        ),
      },
    },
  },
  drowned: {
    ready: { ...BOW, torso: [0.22, 0, -0.1], head: [0.2, 0, -0.25] },
    idle: {
      seconds: 4,
      keys: loop({ torso: [0.26, 0.12, 0.08], head: [0.25, 0.1, 0.2] }, { torso: [0.2, -0.08, -0.12], head: [0.15, -0.1, -0.3] }),
    },
    gait: { kind: 'walk', seconds: 1.4, limp: 0.35, sway: 0.16 },
    moves: {
      'sodden-shot': {
        seconds: 1.9,
        keys: shoot(
          { ...AIM, torso: [0.2, 0, -0.15], head: [0.05, 0, -0.3] },
          { ...AIM, torso: [-0.25, 0.2, -0.15], legs: REAR, ahead: -0.15 },
        ),
      },
      'cough-up-water': {
        seconds: 1.8,
        keys: [
          [0, {}],
          [0.2, { torso: [-0.1, 0, 0] }],
          [0.32, { torso: [0.9, 0, 0], head: [0.3, 0, 0], legs: WIDE }],
          [0.46, { torso: [0.6, 0, 0], head: [0.1, 0, 0], legs: WIDE }],
          [0.6, { torso: [1, 0, 0], head: [0.35, 0, 0], legs: WIDE }],
          [0.78, { torso: [0.8, 0, 0], legs: WIDE }],
          [1, {}],
        ],
      },
    },
  },
  bloated: {
    ready: { torso: [-0.12, 0, 0], legs: [0.2, 0.4, 0.2, 0.4], apart: 0.24, right: [-0.45, 0.02, 0.1, 0.8], left: [0.45, 0.05, 0.12, 0.8] },
    idle: {
      seconds: 2.8,
      keys: loop({ torso: [-0.2, 0, 0.06], left: [0.12, 0.2, 0.42] }, { torso: [-0.1, 0, -0.06], left: [0.2, 0.05, 0.42] }),
    },
    gait: { kind: 'walk', seconds: 1.35, sway: 0.2 },
    moves: {
      'belly-slam': {
        seconds: 1.7,
        keys: [
          [0, {}],
          [0.28, { legs: [0.8, 1.4, 0.8, 1.4], torso: [-0.3, 0, 0] }],
          [0.45, { legs: [0.3, 0.6, 0.3, 0.6], lift: 0.4, ahead: 0.4, torso: [-0.4, 0, 0], left: [0.55, 0.5, 0], right: [-0.55, 0.5, 0] }],
          [0.58, { legs: [0.2, 1.5, 0.2, 1.5], torso: [0.6, 0, 0], ahead: 0.7, left: [0.5, 0.1, 0.2], right: [-0.5, 0.1, 0.2] }],
          [0.78, { legs: [0.2, 1.5, 0.2, 1.5], torso: [0.5, 0, 0], ahead: 0.7 }],
          [1, {}],
        ],
      },
      retch: {
        seconds: 1.9,
        keys: [
          [0, {}],
          [0.2, { left: [0.1, 0.12, 0.42], torso: [0.15, 0, 0] }],
          [0.4, { left: [0.1, 0.12, 0.42], torso: [-0.3, 0, 0], head: [-0.4, 0, 0] }],
          [0.52, { left: [0.1, 0.1, 0.42], torso: [0.75, 0, 0], head: [-0.3, 0, 0], legs: WIDE }],
          [0.75, { left: [0.1, 0.1, 0.42], torso: [0.7, 0.2, 0], head: [-0.3, 0, 0], legs: WIDE }],
          [1, {}],
        ],
      },
      'club-swing': { seconds: 1.5, keys: strike(COILED, SWUNG) },
    },
  },

  // Naglfar.
  bomber: {
    ready: { torso: [0.25, 0, 0], head: [-0.15, 0, 0], right: [-0.2, 0.15, 0.3, 0.6], left: [0.2, 0.15, 0.26] },
    idle: {
      seconds: 2,
      keys: loop({ right: [-0.2, 0.32, 0.34, 0.6], head: [0.1, -0.2, 0] }, { right: [-0.2, 0.12, 0.3, 0.6], head: [-0.2, 0.3, 0] }),
    },
    gait: { kind: 'walk', seconds: 0.8, sway: 0.06 },
    moves: {
      throw: {
        seconds: 1.4,
        keys: strike(
          { legs: REAR, torso: [-0.4, -0.5, 0], right: [-0.4, 0.7, -0.3, 0.8], left: [0.25, 0.6, 0.4] },
          { legs: LUNGE, torso: [0.5, 0.5, 0], right: [0.05, 0.4, 0.52, 0.5], left: [0.35, 0.1, -0.1] },
        ),
      },
      'light-the-fuse': {
        seconds: 1.6,
        keys: [
          [0, {}],
          [0.25, { right: [-0.08, 0.3, 0.36, 0.7], left: [0.05, 0.42, 0.36], head: [0.3, 0, 0] }],
          [0.4, { right: [-0.08, 0.3, 0.36, 0.7], left: [0, 0.46, 0.38], head: [0.3, 0, 0] }],
          [0.5, { right: [-0.08, 0.3, 0.36, 0.7], left: [0.08, 0.4, 0.36], head: [0.3, 0, 0] }],
          [0.65, { right: [-0.35, 0.5, 0.35, 0.7], left: [0.3, 0.5, 0.1], torso: [-0.15, 0.3, 0], legs: REAR }],
          [0.85, { right: [-0.35, 0.5, 0.35, 0.7], torso: [-0.15, 0.3, 0], legs: REAR }],
          [1, {}],
        ],
      },
    },
  },
  deckhand: {
    ready: { ...BLADE, legs: [0.3, 0.5, 0.1, 0.4], apart: 0.16, torso: [0.1, 0.2, 0] },
    // Still finding their sea legs.
    idle: {
      seconds: 2.4,
      keys: loop({ torso: [0.1, 0.2, 0.14], legs: [0.45, 0.8, 0.05, 0.2] }, { torso: [0.1, 0.2, -0.14], legs: [0.1, 0.2, 0.35, 0.8] }),
    },
    gait: { kind: 'run', seconds: 0.6, sway: 0.12 },
    moves: {
      'hook-and-cut': {
        seconds: 1.2,
        keys: [
          [0, {}],
          [0.2, { left: [0.5, 0.5, 0.1], torso: [0, 0.6, 0] }],
          [0.36, { left: [0, 0.4, 0.56], torso: [0.3, -0.3, 0], legs: LUNGE, ahead: 0.2 }],
          [0.52, { left: [0.15, 0.25, 0.2], torso: [0, -0.7, 0], right: [-0.45, 0.6, -0.15, 0.7], ahead: 0.1 }],
          [0.66, { ...SWUNG, ahead: 0.25 }],
          [0.8, { ...SWUNG, ahead: 0.25 }],
          [1, {}],
        ],
      },
      jig: {
        seconds: 1.6,
        keys: [
          [0, {}],
          [0.16, { legs: [1.2, 1.4, 0, 0.1], left: [0.4, 0.6, 0.1], torso: [0, 0.2, 0.1], lift: 0.08 }],
          [0.33, { legs: [0.2, 0.4, 0.2, 0.4] }],
          [0.5, { legs: [0, 0.1, 1.2, 1.4], right: [-0.4, 0.6, 0.1, 0.8], torso: [0, -0.2, -0.1], lift: 0.08 }],
          [0.66, { legs: [0.2, 0.4, 0.2, 0.4] }],
          [0.83, { legs: [1.2, 1.4, 0, 0.1], left: [0.4, 0.6, 0.1], lift: 0.08 }],
          [1, {}],
        ],
      },
    },
  },
  oarsman: {
    ready: { legs: [0.25, 0.4, 0.2, 0.4], apart: 0.18, torso: [0.1, 0, 0], right: [-0.36, 0.2, 0.2, 0.7], left: [0.4, 0.1, 0.12, 0.7] },
    idle: { seconds: 2.6, keys: loop({ torso: [0.16, 0, 0.04], left: [0.36, 0.55, 0.05, 0.9] }, { torso: [0.08, 0, -0.04] }) },
    gait: { kind: 'walk', seconds: 1.2, sway: 0.1 },
    moves: {
      'oar-sweep': { seconds: 1.6, keys: strike({ ...COILED, torso: [0.15, -1.1, 0] }, { ...SWUNG, torso: [0.3, 1.2, 0], legs: WIDE }) },
      // Pulls on the oar as on the bench, dragging the hero in.
      'rowing-pull': {
        seconds: 1.9,
        keys: [
          [0, {}],
          [0.25, { torso: [0.7, 0, 0], right: [-0.12, 0.25, 0.55, 0.5], left: [0.12, 0.25, 0.55, 0.5], legs: LUNGE }],
          [0.5, { torso: [-0.35, 0, 0], right: [-0.18, 0.28, 0.2, 0.9], left: [0.18, 0.28, 0.2, 0.9], legs: REAR, ahead: -0.2 }],
          [0.68, { torso: [0.7, 0, 0], right: [-0.12, 0.25, 0.55, 0.5], left: [0.12, 0.25, 0.55, 0.5], legs: LUNGE }],
          [0.86, { torso: [-0.35, 0, 0], right: [-0.18, 0.28, 0.2, 0.9], left: [0.18, 0.28, 0.2, 0.9], legs: REAR, ahead: -0.2 }],
          [1, {}],
        ],
      },
    },
  },

  // The crags of the wind.
  'gale-shooter': {
    ready: { ...BOW, legs: [0.5, 0.9, 0.1, 0.6], torso: [0.15, 0, 0] },
    idle: { seconds: 1.8, keys: loop({ head: [0.1, 0.4, 0.2], lift: 0.02 }, { head: [-0.1, -0.4, -0.2] }) },
    gait: { kind: 'run', seconds: 0.6 },
    moves: {
      'backstep-shot': {
        seconds: 1.3,
        keys: [
          [0, {}],
          [0.2, { legs: [0.8, 1.4, 0.5, 1.4] }],
          [0.4, { ...AIM, legs: [0.9, 0.7, 0.2, 1], lift: 0.4, ahead: -0.6 }],
          [0.48, { ...AIM, legs: [0.9, 0.7, 0.2, 1], lift: 0.45, ahead: -0.75, torso: [-0.2, 0, 0] }],
          [0.66, { legs: [0.7, 1.3, 0.2, 1], ahead: -1 }],
          [0.8, { ahead: -1 }],
          [1, {}],
        ],
      },
      'call-the-wind': {
        seconds: 1.8,
        keys: [
          [0, {}],
          [0.25, { left: [0.5, 0.75, 0.05], torso: [-0.25, 0.3, 0], head: [-0.35, 0, 0], legs: REAR }],
          [0.5, { left: [0.35, 0.95, 0.15], torso: [-0.3, 0.3, 0], head: [-0.4, 0, 0], legs: REAR }],
          [0.65, { left: [0.1, 0.3, 0.55], torso: [0.4, -0.2, 0], legs: LUNGE }],
          [0.8, { left: [0.1, 0.3, 0.55], torso: [0.4, -0.2, 0], legs: LUNGE }],
          [1, {}],
        ],
      },
    },
  },
  plucked: {
    ready: {
      legs: [0.6, 1.1, 0.5, 1.1],
      torso: [0.45, 0, 0],
      head: [-0.4, 0, 0],
      right: [-0.4, 0.3, -0.1, 0.9],
      left: [0.4, 0.3, -0.1, 0.9],
    },
    idle: {
      seconds: 1.5,
      keys: [
        [0, {}],
        [0.18, { head: [-0.4, 0.6, 0.2] }],
        [0.4, { head: [-0.4, 0.6, 0.2] }],
        [0.5, { head: [-0.2, -0.5, -0.25] }],
        [0.8, { head: [-0.2, -0.5, -0.25] }],
        [1, {}],
      ],
    },
    gait: { kind: 'run', seconds: 0.42, swing: 0.02 },
    moves: {
      peck: {
        seconds: 1,
        keys: [
          [0, {}],
          [0.22, { torso: [0, 0, 0], head: [-0.6, 0, 0] }],
          [0.34, { torso: [0.95, 0, 0], head: [0, 0, 0], ahead: 0.3 }],
          [0.5, { torso: [0.3, 0, 0], head: [-0.5, 0, 0], ahead: 0.25 }],
          [0.62, { torso: [1, 0.15, 0], head: [0, 0, 0], ahead: 0.45 }],
          [0.75, { torso: [0.6, 0, 0], ahead: 0.45 }],
          [1, {}],
        ],
      },
      'flap-and-hop': {
        seconds: 1.2,
        keys: [
          [0, {}],
          [0.2, { legs: [1, 1.8, 0.9, 1.8], left: [0.5, 0.7, -0.1, 0.9], right: [-0.5, 0.7, -0.1, 0.9] }],
          [0.38, { lift: 0.5, legs: [0.5, 0.9, 0.3, 0.9], left: [0.55, 0.15, 0, 0.9], right: [-0.55, 0.15, 0, 0.9], ahead: 0.3 }],
          [0.52, { lift: 0.55, legs: [0.7, 1.1, 0.5, 1.1], left: [0.5, 0.75, -0.1, 0.9], right: [-0.5, 0.75, -0.1, 0.9], ahead: 0.55 }],
          [0.7, { legs: [1, 1.7, 0.8, 1.7], left: [0.3, 0.1, 0.5], right: [-0.3, 0.1, 0.5], ahead: 0.8 }],
          [1, {}],
        ],
      },
    },
  },
  'crag-breaker': {
    ready: { ...BLADE, legs: [0.3, 0.5, 0.25, 0.5], apart: 0.2, torso: [0.18, 0, 0], right: [-0.36, 0.1, 0.2, 0.7] },
    idle: { seconds: 2.8, keys: loop({ torso: [0.1, -0.2, 0], right: [-0.24, 0.5, 0.1, 0.9] }, { torso: [0.2, 0.1, 0] }) },
    gait: { kind: 'walk', seconds: 1.25, sway: 0.07 },
    moves: {
      'pick-smash': {
        seconds: 1.7,
        keys: strike(HIGH, { ...DOWN, torso: [0.85, 0.15, 0] }, { torso: [0.5, 0.1, 0], right: [0, 0.2, 0.45, 0.6], legs: LUNGE }),
      },
      quake: {
        seconds: 1.5,
        keys: [
          [0, {}],
          [0.3, { legs: [1.4, 1.5, 0.05, 0.15], torso: [-0.2, 0, -0.15], left: [0.5, 0.4, 0.1] }],
          [0.42, { legs: [1.4, 1.5, 0.05, 0.15], torso: [-0.2, 0, -0.15], left: [0.5, 0.4, 0.1] }],
          [0.5, { legs: WIDE, apart: 0.3, torso: [0.45, 0, 0.1], left: [0.5, 0.1, 0.2] }],
          [0.75, { legs: WIDE, apart: 0.3, torso: [0.4, 0, 0.1] }],
          [1, {}],
        ],
      },
    },
  },

  // Gnipahellir.
  summoner: {
    leaning: 0,
    ready: { torso: [0.08, 0, 0], right: [-0.32, 0.28, 0.3, 0.6], left: [0.2, 0.1, 0.24], aim: [0, -1, 0.12] },
    idle: {
      seconds: 3.4,
      keys: loop({ left: [0.22, 0.4, 0.34], head: [0.1, 0.15, 0] }, { left: [0.12, 0.45, 0.38], head: [0.1, -0.1, 0] }),
    },
    gait: { kind: 'walk', seconds: 1.3, swing: 0.03 },
    moves: {
      summon: {
        seconds: 2.4,
        keys: [
          [0, {}],
          [0.2, { torso: [0.5, 0, 0], left: [0.2, -0.1, 0.42], head: [0.2, 0, 0], legs: WIDE }],
          [
            0.6,
            { torso: [-0.3, 0, 0], left: [0.35, 0.95, 0.2], right: [-0.35, 0.8, 0.25, 0.7], head: [-0.4, 0, 0], legs: [0, 0.05, 0, 0.05] },
          ],
          [
            0.8,
            {
              torso: [-0.33, 0.1, 0],
              left: [0.4, 0.97, 0.16],
              right: [-0.35, 0.84, 0.25, 0.7],
              head: [-0.45, 0, 0],
              legs: [0, 0.05, 0, 0.05],
            },
          ],
          [1, {}],
        ],
      },
      'skull-curse': {
        seconds: 1.4,
        keys: strike(
          { right: [-0.45, 0.55, -0.1, 0.8], torso: [-0.1, -0.5, 0], aim: [0, -1, 0.3] },
          { right: [-0.02, 0.45, 0.55, 0.5], torso: [0.3, 0.4, 0], aim: [0, -0.35, -1], legs: LUNGE },
        ),
      },
    },
  },
  'cave-watcher': {
    ready: { ...BOW, legs: [0.8, 1.4, 0.4, 1.2], torso: [0.3, 0, 0], head: [-0.3, 0, 0] },
    idle: {
      seconds: 3,
      keys: [
        [0, {}],
        [0.25, { head: [-0.2, 0.7, 0.35] }],
        [0.6, { head: [-0.2, 0.75, 0.4] }],
        [0.75, { head: [-0.3, -0.3, 0] }],
        [1, {}],
      ],
    },
    gait: { kind: 'walk', seconds: 0.9, swing: 0 },
    moves: {
      'crouched-shot': {
        seconds: 1.3,
        keys: shoot(
          { ...AIM, legs: [1, 1.7, 0.4, 1.7], torso: [0.15, 0, 0] },
          { ...AIM, legs: [1, 1.8, 0.4, 1.8], torso: [-0.05, 0, 0], ahead: -0.05 },
        ),
      },
      sniff: {
        seconds: 2,
        keys: [
          [0, {}],
          [0.2, { torso: [0.9, 0, 0], head: [-0.2, 0.3, 0] }],
          [0.35, { torso: [0.95, 0.2, 0], head: [-0.1, 0.4, 0] }],
          [0.5, { torso: [0.95, -0.2, 0], head: [-0.2, -0.4, 0] }],
          [0.7, { torso: [0, 0, 0], head: [-0.5, 0, 0] }],
          [1, {}],
        ],
      },
    },
  },

  // The Iron Wood.
  'iron-brute': {
    ready: {
      ...BLADE,
      legs: [0.2, 0.3, 0.15, 0.3],
      apart: 0.2,
      torso: [0.05, 0, 0],
      right: [-0.4, 0.05, 0.18, 0.6],
      left: [0.42, 0.02, 0.1, 0.6],
    },
    idle: {
      seconds: 3.2,
      keys: [
        [0, {}],
        [0.3, { torso: [0.02, 0, 0], head: [0, 0.3, 0] }],
        [0.36, { torso: [0.08, 0, 0], head: [0, 0.3, 0] }],
        [0.7, { head: [0, -0.3, 0] }],
        [1, {}],
      ],
    },
    gait: { kind: 'walk', seconds: 1.45, sway: 0.13, swing: 0.03 },
    moves: {
      'hammer-fall': {
        seconds: 2,
        keys: [
          [0, {}],
          [0.35, HIGH],
          [0.55, { ...HIGH, torso: [-0.35, -0.3, 0] }],
          [0.63, { ...DOWN, ahead: 0.25 }],
          [0.82, { ...DOWN, ahead: 0.25 }],
          [1, {}],
        ],
      },
      'furnace-roar': {
        seconds: 1.9,
        keys: [
          [0, {}],
          [0.25, { torso: [0.4, 0, 0], left: [0.15, 0.2, 0.35], right: [-0.2, 0.15, 0.35, 0.7] }],
          [0.42, { torso: [-0.35, 0, 0], head: [-0.4, 0, 0], left: [0.58, 0.35, -0.05], right: [-0.58, 0.35, -0.05, 0.6], legs: WIDE }],
          [0.75, { torso: [-0.4, 0.08, 0], head: [-0.45, 0, 0], left: [0.58, 0.4, -0.05], right: [-0.58, 0.4, -0.05, 0.6], legs: WIDE }],
          [1, {}],
        ],
      },
      'back-hand': {
        seconds: 1.3,
        keys: strike(
          { torso: [0.1, 0.8, 0], right: [0.2, 0.35, 0.35, 0.8], legs: WIDE },
          { torso: [0.1, -0.9, 0], right: [-0.58, 0.35, 0.05, 0.6], legs: WIDE },
        ),
      },
    },
  },
  wolfskin: {
    ready: {
      legs: [0.8, 1.3, 0.4, 1.2],
      torso: [0.65, 0, 0],
      head: [-0.6, 0, 0],
      right: [-0.3, 0.05, 0.42, 0.8],
      left: [0.3, 0.05, 0.42, 0.8],
    },
    idle: {
      seconds: 1.7,
      keys: loop({ torso: [0.7, 0.2, 0], right: [-0.32, 0.12, 0.45, 0.8] }, { torso: [0.6, -0.2, 0], left: [0.32, 0.12, 0.45, 0.8] }),
    },
    gait: { kind: 'run', seconds: 0.5, swing: 0.2 },
    moves: {
      maul: {
        seconds: 1.2,
        keys: [
          [0, {}],
          [0.25, { legs: [1, 1.8, 0.7, 1.8], torso: [0.8, 0, 0] }],
          [
            0.42,
            {
              legs: [0.5, 1, -0.6, 0.6],
              lift: 0.4,
              ahead: 0.6,
              torso: [0.2, 0, 0],
              left: [0.3, 0.8, 0.3, 0.8],
              right: [-0.3, 0.8, 0.3, 0.8],
            },
          ],
          [0.56, { legs: LUNGE, ahead: 0.9, torso: [0.8, 0, 0], left: [0.05, 0, 0.45, 0.8], right: [-0.05, 0, 0.45, 0.8] }],
          [0.75, { legs: LUNGE, ahead: 0.9, torso: [0.8, 0, 0], left: [0.4, 0.1, 0.2, 0.8], right: [-0.4, 0.1, 0.2, 0.8] }],
          [1, {}],
        ],
      },
      howl: {
        seconds: 2,
        keys: [
          [0, {}],
          [0.25, { torso: [0.75, 0, 0], head: [0.2, 0, 0] }],
          [0.45, { torso: [-0.35, 0, 0], head: [-0.75, 0, 0], left: [0.4, 0.1, -0.2], right: [-0.4, 0.1, -0.2, 0.8], legs: WIDE }],
          [0.78, { torso: [-0.4, 0, 0.05], head: [-0.8, 0.1, 0], left: [0.42, 0.14, -0.2], right: [-0.42, 0.14, -0.2, 0.8], legs: WIDE }],
          [1, {}],
        ],
      },
    },
  },
  'wood-stalker': {
    ready: { ...BOW, legs: [0.5, 0.8, 0.1, 0.7], torso: [0.12, 0.3, 0], head: [0, -0.3, 0] },
    idle: {
      seconds: 4.2,
      keys: loop({ torso: [0.14, 0.34, 0.03], head: [0, -0.6, 0] }, { torso: [0.12, 0.28, -0.03], head: [0, 0.1, 0] }),
    },
    gait: { kind: 'walk', seconds: 1.1, swing: 0 },
    moves: {
      'ambush-shot': {
        seconds: 1.5,
        keys: [
          [0, {}],
          [0.2, { legs: KNEEL, torso: [0.4, 0, 0] }],
          [0.4, { legs: KNEEL, torso: [0.4, 0, 0] }],
          [0.5, { ...AIM, legs: [0.4, 0.4, -0.3, 0.2] }],
          [0.56, { ...AIM, legs: [0.4, 0.4, -0.3, 0.2], torso: [-0.12, 0, 0] }],
          [0.75, { ...AIM, legs: [0.4, 0.4, -0.3, 0.2] }],
          [1, {}],
        ],
      },
      'play-dead-tree': {
        seconds: 2.8,
        keys: [
          [0, {}],
          [0.2, { legs: [0, 0, 0, 0], torso: [0, 0, 0.12], head: [0.4, 0, 0.2], left: [0.45, 0.85, 0.1] }],
          [0.5, { legs: [0, 0, 0, 0], torso: [0, 0, 0.15], head: [0.4, 0, 0.2], left: [0.46, 0.84, 0.1] }],
          [0.8, { legs: [0, 0, 0, 0], torso: [0, 0, 0.11], head: [0.4, 0, 0.2], left: [0.45, 0.85, 0.1] }],
          [1, {}],
        ],
      },
    },
  },

  // The roots of Yggdrasil.
  wraith: {
    ready: {
      legs: [0.15, 0.7, 0.05, 0.9],
      lift: 0.18,
      torso: [0.2, 0, 0],
      head: [0.05, 0, 0],
      right: [-0.3, 0.3, 0.42, 0.8],
      left: [0.3, 0.3, 0.42, 0.8],
    },
    idle: { seconds: 2.8, keys: loop({ lift: 0.3, torso: [0.15, 0.1, 0.05] }, { lift: 0.2, torso: [0.22, -0.1, -0.05] }) },
    gait: { kind: 'walk', seconds: 1.6, swing: 0.04 },
    moves: {
      'reaping-claws': {
        seconds: 1.3,
        keys: strike(
          { lift: 0.35, torso: [-0.25, 0, 0], left: [0.5, 0.75, -0.1, 0.9], right: [-0.5, 0.75, -0.1, 0.9] },
          { torso: [0.6, 0, 0], left: [-0.1, 0.15, 0.5, 0.9], right: [0.1, 0.15, 0.5, 0.9], ahead: 0.45 },
        ),
      },
      // Sinks as it spins, then rises elsewhere: the game moves it in the middle.
      teleport: {
        seconds: 1.6,
        keys: [
          [0, {}],
          [0.2, { torso: [0.5, 0, 0], left: [0.08, 0.3, 0.2, 0.9], right: [-0.08, 0.3, 0.2, 0.9] }],
          [0.48, { lift: -2.4, yaw: 9.42, torso: [0.1, 0, 0], left: [0.05, 0.9, 0.1], right: [-0.05, 0.9, 0.1, 0.4] }],
          [0.54, { lift: -2.4, yaw: 9.42, torso: [0.1, 0, 0], left: [0.05, 0.9, 0.1], right: [-0.05, 0.9, 0.1, 0.4] }],
          [0.85, { lift: 0.4, yaw: 18.85, torso: [-0.2, 0, 0], left: [0.55, 0.5, 0], right: [-0.55, 0.5, 0, 0.8] }],
          [1, { yaw: 18.85 }],
        ],
      },
      wail: {
        seconds: 1.8,
        keys: [
          [0, {}],
          [0.3, { torso: [0.5, 0, 0], left: [0.12, 0.6, 0.15, 1], right: [-0.12, 0.6, 0.15, 1] }],
          [0.45, { lift: 0.4, torso: [-0.4, 0, 0], head: [-0.4, 0, 0], left: [0.55, 0.4, -0.1], right: [-0.55, 0.4, -0.1, 0.8] }],
          [0.8, { lift: 0.45, torso: [-0.45, 0.1, 0], head: [-0.45, 0, 0.1], left: [0.57, 0.45, -0.1], right: [-0.57, 0.45, -0.1, 0.8] }],
          [1, {}],
        ],
      },
    },
  },
  'root-seer': {
    ready: { ...BOW, torso: [0.15, 0, 0.05], head: [0, 0, 0.15] },
    idle: {
      seconds: 4,
      keys: loop({ torso: [0.12, 0.1, -0.05], head: [0, 0.2, -0.2] }, { torso: [0.18, -0.1, 0.08], head: [0, -0.2, 0.2] }),
    },
    gait: { kind: 'walk', seconds: 1.5, sway: 0.08, limp: 0.2 },
    moves: {
      'seer-gaze': {
        seconds: 2.2,
        keys: [
          [0, {}],
          [0.25, { left: [0.12, 0.6, 0.28, 1], head: [0.2, 0, 0], torso: [0.25, 0, 0] }],
          [0.45, { left: [0.45, 0.6, 0.25], head: [-0.15, 0, 0], torso: [-0.05, 0, 0] }],
          [0.78, { left: [0.47, 0.62, 0.25], head: [-0.15, 0.1, 0], torso: [-0.08, 0, 0] }],
          [1, {}],
        ],
      },
      'rooted-shot': {
        seconds: 1.8,
        keys: shoot({ ...AIM, legs: WIDE, apart: 0.2, torso: [0.1, 0, 0] }, { ...AIM, legs: WIDE, apart: 0.2, torso: [-0.05, 0.1, 0] }),
      },
    },
  },
  barkskin: {
    ready: {
      ...BLADE,
      legs: [0.12, 0.2, 0.08, 0.2],
      apart: 0.2,
      torso: [0.08, 0, 0],
      right: [-0.42, 0.02, 0.12, 0.5],
      left: [0.44, 0, 0.08, 0.5],
    },
    idle: {
      seconds: 4.5,
      keys: loop({ torso: [0.08, 0, 0.06], left: [0.48, 0.08, 0.1, 0.5] }, { torso: [0.08, 0, -0.06], right: [-0.46, 0.08, 0.12, 0.5] }),
    },
    gait: { kind: 'walk', seconds: 1.6, sway: 0.16, swing: 0.02 },
    moves: {
      'trunk-swing': {
        seconds: 1.8,
        keys: strike({ ...COILED, torso: [0.05, -1, 0.1], legs: WIDE }, { ...SWUNG, torso: [0.15, 1.1, -0.1], legs: WIDE }),
      },
      'take-root': {
        seconds: 2.6,
        keys: [
          [0, {}],
          [0.2, { legs: [0.7, 1.4, 0.7, 1.4], torso: [0.6, 0, 0], left: [0.3, -0.25, 0.35], right: [-0.3, -0.2, 0.35, 0.5] }],
          [0.4, { legs: [0.7, 1.4, 0.7, 1.4], torso: [0.6, 0, 0], left: [0.3, -0.25, 0.35], right: [-0.3, -0.2, 0.35, 0.5] }],
          [0.65, { legs: [0, 0, 0, 0], torso: [-0.2, 0, 0], head: [-0.3, 0, 0], left: [0.45, 0.9, 0], right: [-0.45, 0.85, 0, 0.6] }],
          [0.82, { legs: [0, 0, 0, 0], torso: [-0.2, 0, 0.05], head: [-0.3, 0, 0], left: [0.47, 0.88, 0], right: [-0.43, 0.87, 0, 0.6] }],
          [1, {}],
        ],
      },
    },
  },

  // The frozen sea.
  'frost-rusher': {
    ready: {
      legs: [0.6, 0.9, -0.1, 0.8],
      torso: [0.3, -0.3, 0],
      head: [-0.2, 0.3, 0],
      right: [-0.38, 0.3, -0.1, 0.8],
      left: [0.2, 0.3, 0.4],
    },
    idle: { seconds: 1.3, keys: loop({ torso: [0.32, -0.26, 0.03] }, { torso: [0.3, -0.34, -0.03] }, { torso: [0.32, -0.26, 0.03] }) },
    gait: { kind: 'run', seconds: 0.5 },
    moves: {
      'ice-thrust': {
        seconds: 1,
        keys: strike(
          { torso: [0.1, -0.7, 0], right: [-0.4, 0.4, -0.3, 0.8], legs: REAR },
          { legs: [1, 0.9, -0.7, 0.3], torso: [0.4, 0.4, 0], right: [-0.02, 0.42, 0.57, 0.4], aim: [0.05, 0, 1], ahead: 0.6 },
        ),
      },
      slide: {
        seconds: 1.3,
        keys: [
          [0, {}],
          [0.2, { legs: LUNGE, ahead: 0.1 }],
          [0.4, { legs: [1.35, 0.5, 0.3, 2], torso: [-0.3, -0.2, 0], left: [0.45, 0.2, -0.2], ahead: 0.9 }],
          [0.65, { legs: [1.35, 0.5, 0.3, 2], torso: [-0.2, 0.5, 0], right: [0.2, 0.15, 0.45, 0.7], ahead: 1.7 }],
          [0.85, { legs: LUNGE, ahead: 1.8 }],
          [1, { ahead: 1.8 }],
        ],
      },
    },
  },
  'ice-watcher': {
    ready: { ...BOW, torso: [0.18, 0, 0], head: [0.05, 0, 0] },
    // Shivers.
    idle: {
      seconds: 2,
      keys: Array.from(
        { length: 17 },
        (_, i): Key => [
          i / 16,
          i === 0 || i === 16 ? {} : { torso: [0.22, i % 2 ? 0.03 : -0.03, 0], head: [0.12, i % 2 ? -0.05 : 0.05, 0] },
        ],
      ),
    },
    gait: { kind: 'walk', seconds: 1.1, sway: 0.05 },
    moves: {
      'kneeling-shot': { seconds: 1.8, keys: shoot({ ...AIM, legs: KNEEL }, { ...AIM, legs: KNEEL, torso: [-0.1, 0, 0] }) },
      'stamp-feet': {
        seconds: 1.4,
        keys: [
          [0, {}],
          [0.17, { legs: [1, 1.3, 0, 0.1], left: [0.05, 0.42, 0.28] }],
          [0.33, { left: [0.05, 0.36, 0.28] }],
          [0.5, { legs: [0, 0.1, 1, 1.3], left: [0.05, 0.42, 0.28] }],
          [0.67, { left: [0.05, 0.36, 0.28] }],
          [0.83, { legs: [1, 1.3, 0, 0.1], left: [0.05, 0.42, 0.28] }],
          [1, {}],
        ],
      },
    },
  },
  'rime-brute': {
    ready: { ...BLADE, legs: [0.35, 0.6, 0.3, 0.6], apart: 0.22, torso: [0.25, 0, 0], head: [-0.15, 0, 0], right: [-0.4, 0.05, 0.2, 0.6] },
    idle: { seconds: 2.8, keys: loop({ torso: [0.12, 0, 0] }, { torso: [0.32, 0, 0], head: [-0.25, 0, 0] }) },
    gait: { kind: 'walk', seconds: 1.3, sway: 0.1 },
    moves: {
      'frost-slam': {
        seconds: 1.8,
        keys: [
          [0, {}],
          [0.3, HIGH],
          [0.42, { ...HIGH, lift: 0.3 }],
          [0.53, { ...DOWN, legs: [0.9, 1.7, 0.6, 1.7], torso: [0.7, 0, 0] }],
          [0.78, { ...DOWN, legs: [0.9, 1.7, 0.6, 1.7], torso: [0.65, 0, 0] }],
          [1, {}],
        ],
      },
      'cold-breath': {
        seconds: 2,
        keys: [
          [0, {}],
          [0.3, { torso: [-0.3, 0, 0], head: [-0.3, 0, 0], left: [0.5, 0.2, -0.1] }],
          [0.45, { torso: [0.5, 0.5, 0], head: [-0.4, 0, 0], left: [0.5, 0.1, -0.1], legs: LUNGE }],
          [0.8, { torso: [0.5, -0.5, 0], head: [-0.4, 0, 0], left: [0.5, 0.1, -0.1], legs: LUNGE }],
          [1, {}],
        ],
      },
    },
  },

  // Éljúdnir.
  'hall-brute': {
    ready: { legs: [0.1, 0.15, 0.02, 0.1], apart: 0.16, torso: [-0.04, 0, 0], right: [-0.4, 0.1, 0.24, 0.6], left: [0.3, 0.02, 0.05] },
    idle: { seconds: 3.6, keys: loop({ head: [0, 0.35, 0] }, { torso: [-0.07, 0, 0] }, { head: [0, -0.35, 0] }) },
    gait: { kind: 'walk', seconds: 1.3, swing: 0.03 },
    moves: {
      cleave: { seconds: 1.6, keys: strike(HIGH, DOWN) },
      'executioner-spin': {
        seconds: 1.7,
        keys: [
          [0, {}],
          [0.28, { ...COILED, torso: [0.1, -0.9, 0] }],
          [0.4, { ...COILED, torso: [0.1, -0.9, 0] }],
          [0.7, { yaw: 12.57, legs: WIDE, torso: [0.15, 0.2, 0], right: [-0.57, 0.36, 0.16, 0.2], left: [0.5, 0.4, 0.1] }],
          [0.85, { yaw: 12.57, legs: LUNGE, torso: [0.3, 0.6, 0] }],
          [1, { yaw: 12.57 }],
        ],
      },
      sentence: {
        seconds: 1.9,
        keys: [
          [0, {}],
          [0.3, { right: [-0.3, 0.5, 0.45, 0.4], torso: [0, 0.3, 0], weapon: [-0.5, 0, 0] }],
          [0.6, { right: [-0.3, 0.52, 0.45, 0.4], torso: [0, 0.3, 0], head: [-0.15, 0, 0], weapon: [-0.5, 0, 0] }],
          [1, {}],
        ],
      },
    },
  },
  'hall-servant': {
    ready: { torso: [0.12, 0, 0], head: [0.3, 0, 0], right: [-0.14, 0.12, 0.26, 0.6], left: [0.1, 0.14, 0.26, 0.6] },
    idle: {
      seconds: 3,
      keys: [
        [0, {}],
        [0.4, { head: [0.35, 0, 0] }],
        [0.46, { head: [-0.15, 0, 0.5] }],
        [0.8, { head: [-0.15, 0, 0.55] }],
        [1, {}],
      ],
    },
    gait: { kind: 'walk', seconds: 0.7, swing: 0 },
    moves: {
      'cleaver-chops': {
        seconds: 1.2,
        keys: [
          [0, {}],
          [0.18, { right: [-0.25, 0.85, 0.05, 0.7], torso: [-0.1, -0.2, 0], head: [0, 0, 0] }],
          [0.3, { right: [-0.05, 0.1, 0.5, 0.6], torso: [0.4, 0.2, 0], head: [0, 0, 0], ahead: 0.2 }],
          [0.44, { right: [-0.25, 0.85, 0.05, 0.7], torso: [-0.05, -0.2, 0], head: [0, 0, 0], ahead: 0.25 }],
          [0.56, { right: [-0.05, 0.1, 0.5, 0.6], torso: [0.45, 0.2, 0], head: [0, 0, 0], ahead: 0.5 }],
          [0.72, { right: [-0.05, 0.1, 0.5, 0.6], torso: [0.45, 0.2, 0], ahead: 0.5 }],
          [1, {}],
        ],
      },
      curtsy: {
        seconds: 1.9,
        keys: [
          [0, {}],
          [
            0.35,
            { legs: [0.8, 1.1, -0.5, 1.2], torso: [0.45, 0, 0], head: [0.4, 0, 0], left: [0.5, 0, 0.05], right: [-0.5, 0, 0.05, 0.4] },
          ],
          [0.6, { legs: [0.8, 1.1, -0.5, 1.2], torso: [0.5, 0, 0], head: [0.4, 0, 0], left: [0.5, 0, 0.05], right: [-0.5, 0, 0.05, 0.4] }],
          [1, {}],
        ],
      },
    },
  },
  'hall-guard': {
    ready: {
      hold: [
        [-0.13, 0.17, 0.2],
        [0.7, 0.5, 0.22],
      ],
      legs: [0, 0.02, 0, 0.02],
      torso: [-0.05, 0, 0],
    },
    idle: {
      seconds: 4,
      keys: [
        [0, {}],
        [0.4, { torso: [-0.07, 0, 0] }],
        [0.5, { head: [0, 0.4, 0] }],
        [0.75, { head: [0, 0.4, 0] }],
        [0.85, {}],
        [1, {}],
      ],
    },
    gait: { kind: 'walk', seconds: 1 },
    moves: {
      volley: {
        seconds: 2,
        keys: [
          [0, {}],
          [0.18, AIM],
          [0.3, AIM],
          [0.34, { ...AIM, torso: [-0.12, 0, 0] }],
          [0.46, AIM],
          [0.5, { ...AIM, torso: [-0.12, 0, 0] }],
          [0.62, AIM],
          [0.66, { ...AIM, torso: [-0.12, 0, 0] }],
          [0.8, AIM],
          [1, {}],
        ],
      },
      'present-arms': {
        seconds: 1.8,
        keys: [
          [0, {}],
          [
            0.2,
            {
              hold: [
                [-0.08, 0.25, 0.36],
                [0, 1, 0.05],
              ],
            },
          ],
          [
            0.35,
            {
              hold: [
                [-0.08, 0.32, 0.38],
                [0, 1, 0.02],
              ],
              head: [-0.1, 0, 0],
            },
          ],
          [
            0.75,
            {
              hold: [
                [-0.08, 0.32, 0.38],
                [0, 1, 0.02],
              ],
              head: [-0.1, 0, 0],
            },
          ],
          [1, {}],
        ],
      },
    },
  },
}

export const BOSSES: Record<string, Manner> = {
  modgud: {
    leaning: 68,
    ready: {
      isShielded: true,
      legs: [0.4, 0.5, -0.05, 0.4],
      torso: [0.08, -0.35, 0],
      head: [0, 0.35, 0],
      left: [0.05, 0.3, 0.38, 0.9],
      right: [-0.38, 0.25, 0.05, 0.8],
      aim: [-0.15, 0.55, 1],
    },
    idle: {
      seconds: 3,
      keys: loop({ torso: [0.1, -0.3, 0], left: [0.05, 0.34, 0.39, 0.9] }, { torso: [0.06, -0.4, 0], right: [-0.38, 0.29, 0.05, 0.8] }),
    },
    gait: { kind: 'walk', seconds: 1.05, swing: 0.03 },
    moves: {
      'spear-thrust': {
        seconds: 1.5,
        keys: strike(
          { legs: REAR, torso: [0, -0.9, 0], head: [0, 0.8, 0], right: [-0.42, 0.42, -0.3, 0.8], aim: [0.05, 0.08, 1], ahead: -0.15 },
          {
            legs: [1, 0.9, -0.7, 0.3],
            torso: [0.35, 0.5, 0],
            head: [-0.2, -0.4, 0],
            right: [-0.04, 0.42, 0.57, 0.4],
            left: [0.4, 0.25, 0],
            aim: [0.05, -0.05, 1],
            ahead: 0.7,
          },
        ),
      },
      'spear-sweep': {
        seconds: 1.7,
        keys: strike(
          { ...COILED, torso: [0.1, -1.2, 0], aim: [-1, 0.15, 0.1] },
          { ...SWUNG, torso: [0.2, 1.2, 0], aim: [1, -0.1, 0.5], legs: WIDE },
        ),
      },
      guard: {
        seconds: 1.8,
        keys: [
          [0, {}],
          [0.2, { legs: KNEEL, torso: [0.2, -0.4, 0], left: [0, 0.44, 0.38, 1], head: [0.05, 0.4, 0] }],
          [0.45, { legs: KNEEL, torso: [0.15, -0.45, 0], left: [0, 0.42, 0.35, 1], head: [0.05, 0.4, 0], ahead: -0.06 }],
          [0.75, { legs: KNEEL, torso: [0.2, -0.4, 0], left: [0, 0.44, 0.38, 1], head: [0.05, 0.4, 0] }],
          [1, {}],
        ],
      },
      // Strikes the bridge with the butt of her spear, and it falls away in places.
      toll: {
        seconds: 2.1,
        keys: [
          [0, {}],
          [
            0.3,
            {
              legs: [0, 0, 0, 0],
              torso: [-0.15, 0, 0],
              head: [-0.2, 0, 0],
              right: [-0.3, 0.85, 0.3, 0.6],
              left: [0.5, 0.5, 0.1],
              aim: [0, 1, 0.02],
            },
          ],
          [
            0.45,
            {
              legs: [0, 0, 0, 0],
              torso: [-0.18, 0, 0],
              head: [-0.2, 0, 0],
              right: [-0.3, 0.88, 0.3, 0.6],
              left: [0.5, 0.5, 0.1],
              aim: [0, 1, 0.02],
            },
          ],
          [0.53, { legs: WIDE, torso: [0.3, 0, 0], right: [-0.3, 0.15, 0.4, 0.6], left: [0.5, 0.3, 0.1], aim: [0, 1, 0.02] }],
          [0.8, { legs: WIDE, torso: [0.3, 0, 0], right: [-0.3, 0.15, 0.4, 0.6], left: [0.5, 0.3, 0.1], aim: [0, 1, 0.02] }],
          [1, {}],
        ],
      },
    },
  },
  'modgud-doubled': {
    leaning: 68,
    ready: {
      isShielded: true,
      legs: [0.2, 0.6, 0, 0.7],
      lift: 0.1,
      torso: [0.05, -0.3, 0],
      head: [0, 0.3, 0],
      left: [0.3, 0.3, 0.28, 0.9],
      right: [-0.4, 0.35, 0.1, 0.8],
      aim: [-0.2, 0.7, 1],
    },
    idle: { seconds: 2.6, keys: loop({ lift: 0.2, torso: [0, -0.2, 0.05] }, { lift: 0.12, torso: [0.08, -0.4, -0.05] }) },
    gait: { kind: 'walk', seconds: 1.3, swing: 0.02 },
    moves: {
      'twin-thrust': {
        seconds: 1.8,
        keys: [
          [0, {}],
          [0.2, { torso: [0, -0.9, 0], right: [-0.42, 0.42, -0.3, 0.8], aim: [0.05, 0.08, 1] }],
          [0.32, { torso: [0, -0.9, 0], right: [-0.42, 0.42, -0.3, 0.8], aim: [0.05, 0.08, 1] }],
          [0.4, { legs: LUNGE, torso: [0.35, 0.5, 0], right: [-0.04, 0.42, 0.57, 0.4], aim: [0.05, -0.05, 1], ahead: 0.6 }],
          [0.54, { torso: [0, -0.9, 0], right: [-0.42, 0.62, -0.3, 0.8], aim: [0.05, 0.08, 1], ahead: 0.4 }],
          [0.64, { legs: LUNGE, torso: [0.45, 0.6, 0], right: [0.02, 0.3, 0.55, 0.4], aim: [0.05, -0.15, 1], ahead: 1.2 }],
          [0.8, { legs: LUNGE, torso: [0.45, 0.6, 0], right: [0.02, 0.3, 0.55, 0.4], aim: [0.05, -0.15, 1], ahead: 1.2 }],
          [1, {}],
        ],
      },
      'echoing-sweep': {
        seconds: 2,
        keys: [
          [0, {}],
          [0.22, { ...COILED, aim: [-1, 0.15, 0.1], torso: [0.1, -1.2, 0] }],
          [0.34, { ...COILED, aim: [-1, 0.15, 0.1], torso: [0.1, -1.2, 0] }],
          [0.46, { ...SWUNG, aim: [1, -0.1, 0.5], torso: [0.2, 1.2, 0] }],
          [0.58, { ...SWUNG, aim: [1, -0.1, 0.5], torso: [0.1, 1.3, 0] }],
          [0.7, { ...COILED, aim: [-1, 0.15, 0.1], torso: [0.2, -1.2, 0], ahead: 0.3 }],
          [0.82, { ...COILED, aim: [-1, 0.15, 0.1], torso: [0.2, -1.1, 0], ahead: 0.3 }],
          [1, {}],
        ],
      },
      'ghost-step': {
        seconds: 1.3,
        keys: [
          [0, {}],
          [0.25, { torso: [0.3, 0, -0.3], left: [0.1, 0.4, 0.3, 1], legs: WIDE }],
          [0.5, { aside: 1.4, yaw: 3.14, lift: 0.3, torso: [-0.1, 0, 0.3] }],
          [0.75, { aside: 0, yaw: 6.28, lift: 0.2 }],
          [1, { yaw: 6.28 }],
        ],
      },
      'split-in-two': {
        seconds: 2.2,
        keys: [
          [0, {}],
          [0.3, { torso: [0.5, 0, 0], head: [0.3, 0, 0], left: [0.1, 0.35, 0.25, 1], right: [-0.12, 0.35, 0.25, 1], legs: WIDE }],
          [
            0.5,
            { lift: 0.45, torso: [-0.35, 0, 0], head: [-0.4, 0, 0], left: [0.57, 0.5, 0], right: [-0.57, 0.5, 0, 0.7], aim: [-0.4, 1, 0] },
          ],
          [
            0.8,
            {
              lift: 0.5,
              torso: [-0.38, 0.1, 0],
              head: [-0.4, 0, 0],
              left: [0.57, 0.55, 0],
              right: [-0.57, 0.55, 0, 0.7],
              aim: [-0.4, 1, 0],
            },
          ],
          [1, {}],
        ],
      },
    },
  },
  hrym: {
    ready: { legs: [0.3, 0.5, 0.2, 0.5], apart: 0.22, torso: [0.15, 0, 0], right: [-0.42, 0.2, 0.2, 0.7], left: [0.44, 0.12, 0.12, 0.7] },
    idle: {
      seconds: 3.4,
      keys: loop({ torso: [0.15, 0.1, 0.07], legs: [0.45, 0.8, 0.1, 0.3] }, { torso: [0.15, -0.1, -0.07], legs: [0.1, 0.3, 0.4, 0.8] }),
    },
    gait: { kind: 'walk', seconds: 1.55, sway: 0.13, swing: 0.05 },
    moves: {
      'tiller-smash': { seconds: 2.1, keys: strike(HIGH, { ...DOWN, ahead: 0.35 }) },
      'anchor-throw': {
        seconds: 2,
        keys: strike(
          { legs: REAR, torso: [-0.2, 0.9, 0], head: [0, -0.7, 0], left: [0.5, 0.6, -0.25, 0.8], offhand: [0.8, 0, 0] },
          {
            legs: [-0.45, 0.4, 0.7, 0.8],
            torso: [0.45, -0.7, 0],
            head: [-0.2, 0.5, 0],
            left: [0.05, 0.45, 0.56, 0.4],
            offhand: [-1.3, 0, 0],
            ahead: 0.25,
          },
        ),
      },
      'haul-in': {
        seconds: 1.8,
        keys: [
          [0, {}],
          [0.2, { torso: [0.4, -0.5, 0], left: [0.1, 0.35, 0.55], legs: LUNGE, offhand: [-1.3, 0, 0] }],
          [0.45, { torso: [-0.3, 0.5, 0], left: [0.4, 0.3, 0, 0.9], legs: REAR, ahead: -0.2 }],
          [0.62, { torso: [0.4, -0.4, 0], left: [0.1, 0.35, 0.5], legs: LUNGE, offhand: [-0.9, 0, 0] }],
          [0.85, { torso: [-0.35, 0.6, 0], left: [0.42, 0.35, -0.1, 0.9], legs: REAR, ahead: -0.25 }],
          [1, {}],
        ],
      },
      'steer-the-storm': {
        seconds: 2.4,
        keys: [
          [0, {}],
          [0.25, { torso: [0.2, -0.9, 0.15], right: [-0.2, 0.3, 0.45, 0.7], left: [0, 0.35, 0.42, 0.7], legs: WIDE }],
          [0.6, { torso: [0.2, 1, -0.15], right: [-0.1, 0.3, 0.45, 0.7], left: [0.15, 0.35, 0.42, 0.7], legs: WIDE }],
          [0.8, { torso: [0.1, 1, -0.15], right: [-0.1, 0.3, 0.45, 0.7], left: [0.15, 0.35, 0.42, 0.7], legs: WIDE }],
          [1, {}],
        ],
      },
    },
  },
  'hrym-rimed': {
    ready: {
      legs: [0.4, 0.7, 0.35, 0.7],
      apart: 0.24,
      torso: [0.3, 0, 0],
      head: [-0.25, 0, 0],
      right: [-0.45, 0.15, 0.22, 0.8],
      left: [0.46, 0.12, 0.2, 0.8],
    },
    idle: { seconds: 3, keys: loop({ torso: [0.18, 0, 0], head: [-0.15, 0.2, 0] }, { torso: [0.36, 0, 0], head: [-0.3, -0.2, 0] }) },
    gait: { kind: 'walk', seconds: 1.4, sway: 0.16, limp: 0.15 },
    moves: {
      'frost-wave': {
        seconds: 2,
        keys: strike(
          { ...COILED, legs: [0.9, 1.5, 0.5, 1.4], torso: [0.6, -1, 0], right: [-0.5, 0, -0.1, 0.7] },
          { ...SWUNG, legs: LUNGE, torso: [-0.1, 1, 0], right: [0.3, 0.7, 0.35, 0.7] },
        ),
      },
      'anchor-whirl': {
        seconds: 2.4,
        keys: [
          [0, {}],
          [0.22, { torso: [0.1, 0.9, 0], left: [0.5, 0.4, -0.2, 0.7] }],
          [
            0.72,
            {
              yaw: -18.85,
              torso: [0.05, -0.2, 0],
              left: [0.58, 0.42, 0.05, 0.4],
              offhand: [0, 0, 1.4],
              right: [-0.35, 0.3, 0.2, 0.8],
              legs: WIDE,
            },
          ],
          [0.86, { yaw: -18.85, torso: [0.4, -0.6, 0], left: [0.1, 0.1, 0.5], legs: LUNGE }],
          [1, { yaw: -18.85 }],
        ],
      },
      'ice-stomp': {
        seconds: 1.7,
        keys: [
          [0, {}],
          [0.3, { legs: [0.05, 0.15, 1.45, 1.5], torso: [-0.2, 0, 0.15], right: [-0.5, 0.6, 0, 0.8], left: [0.5, 0.6, 0, 0.8] }],
          [0.42, { legs: [0.05, 0.15, 1.45, 1.5], torso: [-0.25, 0, 0.15], right: [-0.5, 0.65, 0, 0.8], left: [0.5, 0.65, 0, 0.8] }],
          [
            0.5,
            { legs: [0.8, 1.4, 0.8, 1.4], apart: 0.3, torso: [0.6, 0, 0], right: [-0.45, 0.05, 0.3, 0.8], left: [0.45, 0.05, 0.3, 0.8] },
          ],
          [0.78, { legs: [0.8, 1.4, 0.8, 1.4], apart: 0.3, torso: [0.55, 0, 0] }],
          [1, {}],
        ],
      },
      'shatter-armour': {
        seconds: 2,
        keys: [
          [0, {}],
          [
            0.35,
            {
              torso: [0.75, 0, 0],
              head: [0.3, 0, 0],
              right: [-0.1, 0.25, 0.35, 1],
              left: [0.1, 0.25, 0.35, 1],
              legs: [0.8, 1.4, 0.8, 1.4],
            },
          ],
          [0.5, { torso: [-0.4, 0, 0], head: [-0.5, 0, 0], right: [-0.58, 0.4, -0.05, 0.6], left: [0.58, 0.4, -0.05, 0.6], legs: WIDE }],
          [
            0.8,
            { torso: [-0.42, 0.06, 0], head: [-0.5, 0, 0], right: [-0.58, 0.45, -0.05, 0.6], left: [0.58, 0.45, -0.05, 0.6], legs: WIDE },
          ],
          [1, {}],
        ],
      },
    },
  },
  hel: {
    ready: {
      legs: [0.02, 0.05, 0, 0.05],
      torso: [-0.05, 0, 0],
      head: [0.1, 0, 0],
      right: [-0.34, 0.05, 0.14, 0.4],
      left: [0.24, 0.24, 0.3],
    },
    // Shows one half of her face, then the other.
    idle: {
      seconds: 5,
      keys: [
        [0, {}],
        [0.2, { head: [0.1, 0.7, 0] }],
        [0.42, { head: [0.1, 0.7, 0], left: [0.24, 0.3, 0.32] }],
        [0.62, { head: [0.1, -0.7, 0] }],
        [0.84, { head: [0.1, -0.7, 0], left: [0.26, 0.22, 0.3] }],
        [1, {}],
      ],
    },
    gait: { kind: 'walk', seconds: 1.6, swing: 0.02 },
    moves: {
      'famine-cut': {
        seconds: 1.4,
        keys: strike(
          { ...COILED, legs: REAR, torso: [-0.1, -0.9, 0], right: [-0.45, 0.6, -0.25, 0.8] },
          { ...SWUNG, legs: LUNGE, torso: [0.2, 0.9, 0], ahead: 0.5 },
        ),
      },
      'raise-the-dead': {
        seconds: 2.6,
        keys: [
          [0, {}],
          [0.22, { torso: [0.35, 0, 0], head: [0.2, 0, 0], left: [0.3, -0.05, 0.42], right: [-0.3, -0.05, 0.42, 0.5] }],
          [0.62, { torso: [-0.25, 0, 0], head: [-0.35, 0, 0], left: [0.4, 0.95, 0.15], right: [-0.4, 0.95, 0.15, 0.6] }],
          [0.82, { torso: [-0.28, 0, 0], head: [-0.4, 0, 0], left: [0.42, 0.96, 0.12], right: [-0.42, 0.96, 0.12, 0.6] }],
          [1, {}],
        ],
      },
      'drain-life': {
        seconds: 2.2,
        keys: [
          [0, {}],
          [0.22, { left: [0.12, 0.48, 0.57], torso: [0.15, -0.4, 0], head: [0, 0.3, 0], legs: LUNGE }],
          [0.55, { left: [0.12, 0.52, 0.55], torso: [0.12, -0.38, 0.04], head: [0, 0.3, 0.1], legs: LUNGE }],
          [0.75, { left: [0.12, 0.45, 0.2, 0.9], torso: [-0.25, 0.1, 0], head: [-0.3, 0, 0] }],
          [1, {}],
        ],
      },
      'queen-of-the-dead': {
        seconds: 2.4,
        keys: [
          [0, {}],
          [0.3, { torso: [0.55, 0, 0], head: [0.4, 0, 0], left: [0.1, 0.5, 0.2, 1], right: [-0.1, 0.5, 0.2, 1] }],
          [0.45, { lift: 0.35, torso: [-0.4, 0, 0], head: [-0.45, 0, 0], left: [0.57, 0.35, -0.05], right: [-0.57, 0.35, -0.05, 0.6] }],
          [0.8, { lift: 0.4, torso: [-0.42, 0, 0], head: [-0.45, 0.15, 0], left: [0.57, 0.42, -0.05], right: [-0.57, 0.42, -0.05, 0.6] }],
          [1, {}],
        ],
      },
      banish: {
        seconds: 1.3,
        keys: strike(
          { left: [-0.15, 0.4, 0.3, 1], torso: [0, -0.5, 0], head: [0, 0.5, 0] },
          { left: [0.57, 0.48, 0.15], torso: [0, 0.6, 0], head: [0, -0.5, 0] },
        ),
      },
    },
  },
}
// biome-ignore-end format: one gesture to a line reads as a storyboard
