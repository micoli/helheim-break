import { STARTING_HACKSILVER } from './hacksilver.ts'

// In ashes, for each step in turn.
export const COMFORTS = {
  hacksilver: { prices: [40, 80, 140] },
  redraws: { prices: [60, 150] },
} as const satisfies Record<string, { prices: readonly number[] }>

export type ComfortId = keyof typeof COMFORTS

// How many steps of each are held.
export type Comforts = Record<ComfortId, number>

export const COMFORT_IDS = Object.keys(COMFORTS) as [ComfortId, ...ComfortId[]]

export const NO_COMFORTS: Comforts = { hacksilver: 0, redraws: 0 }

// Hacksilver given by each step.
export const HACKSILVER_STEP = 15

export const startingHacksilver = ({ hacksilver }: Comforts): number => STARTING_HACKSILVER + hacksilver * HACKSILVER_STEP
