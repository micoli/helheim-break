// Where the bones of a hound start, [side, up, ahead], shared by its model and by its poses.
// The trunk stands as it naturally does, while the legs hang straight, for the poses to bend.
export const HOUND_BONES = {
  chest: [0, 1, 0],
  embers: [0, 1.18, 0.1],
  neck: [0, 1.14, 0.58],
  head: [0, 1.44, 0.98],
  jaw: [0, 1.37, 1.04],
  tail: [0, 1.08, -0.72],
  tailTip: [0, 0.82, -1],
  chain: [0, 1.02, 0.84],
  front: [0.27, 0.92, 0.44],
  hind: [0.25, 0.96, -0.55],
} as const

// From the top of a leg to the ground.
export const FRONT_LEG = { upper: 0.44, lower: 0.42, paw: 0.1 }
export const HIND_LEG = { upper: 0.42, lower: 0.42, hock: 0.28, paw: 0.08 }

export const CHAIN = { links: 5, length: 0.46 }
