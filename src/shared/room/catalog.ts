export interface Prop {
  // The footprint, before any turn.
  width: number
  depth: number
}

export const PROPS = {
  crate: { width: 1, depth: 1 },
  'crate-long': { width: 2, depth: 1 },
  'crate-stack': { width: 2, depth: 1 },
  barrel: { width: 0.6, depth: 0.6 },
  barrels: { width: 1.2, depth: 0.6 },
  sacks: { width: 1.8, depth: 0.6 },
  rock: { width: 1.1, depth: 1 },
  'big-rock': { width: 2.5, depth: 2 },
  logs: { width: 1.9, depth: 1.5 },
  well: { width: 1.3, depth: 1.3 },
  statue: { width: 1.1, depth: 1.1 },
  lamppost: { width: 0.4, depth: 0.4 },
} satisfies Record<string, Prop>

// Not one of the props: a room has one at most, which opens once the hero is this close to its middle.
export const CHEST = { width: 0.94, depth: 0.6, reach: 1.5 }

export type PropName = keyof typeof PROPS

export const PROP_NAMES = Object.keys(PROPS) as PropName[]
