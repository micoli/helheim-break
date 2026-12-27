import { ashesOn } from './ashes.ts'
import { COMFORTS, type ComfortId, type Comforts, NO_COMFORTS, startingHacksilver } from './comforts.ts'
import { type Ending, type Facts, NO_FACTS, withFloorWon, withRunOver } from './facts.ts'
import { gateAfter, isBossFloor } from './gates.ts'
import { GIFTS, type GiftId, type Gifts, NO_GIFTS } from './gifts.ts'
import { PLAYABLE_STRETCHES, type Run, type Start } from './run.ts'
import type { Foe } from './state.ts'
import { UNLOCKS, type UnlockId } from './unlocks.ts'

// What a player keeps from every run.
export interface Profile {
  version: 2
  ashes: number
  gifts: Gifts
  comforts: Comforts
  unlocks: UnlockId[]
  // The stretch of the furthest gate open.
  gate: number
  // The last floor that gave ashes, and what its run gave so far, so that none is paid twice.
  credited: { run: number; floor: number; ashes: number } | null
  facts: Facts
  // The dialogues played. Any name is kept, even that of a dialogue removed since.
  told: string[]
}

export const NEW_PROFILE: Profile = {
  version: 2,
  ashes: 0,
  gifts: NO_GIFTS,
  comforts: NO_COMFORTS,
  unlocks: [],
  gate: 1,
  credited: null,
  facts: NO_FACTS,
  told: [],
}

export const earnedIn = ({ credited }: Profile, run: Run): number => (credited?.run === run.seed ? credited.ashes : 0)

// To be called as soon as the last fight of a floor is won, however often it is.
export const creditFloor = (profile: Profile, run: Run): Profile => {
  const { seed, floor } = run
  const { credited } = profile
  if (credited?.run === seed && credited.floor >= floor) return profile
  const ashes = ashesOn(floor)
  return {
    ...profile,
    ashes: profile.ashes + ashes,
    gate: isBossFloor(floor) ? Math.max(profile.gate, gateAfter(floor)) : profile.gate,
    credited: { run: seed, floor, ashes: earnedIn(profile, run) + ashes },
    facts: withFloorWon(profile.facts, run),
  }
}

// To be called once, when the run ends.
export const endRun = (profile: Profile, run: Run, ending: Ending, slainBy: Foe | null): Profile => ({
  ...profile,
  facts: withRunOver(profile.facts, run, ending, slainBy),
})

// Only those that lead somewhere.
export const openGates = ({ gate }: Profile): number[] => Array.from({ length: Math.min(gate, PLAYABLE_STRETCHES) }, (_, i) => i + 1)

export const startFrom = ({ gifts, comforts, unlocks }: Profile, stretch = 1): Start => ({
  hacksilver: startingHacksilver(comforts),
  freeRedraws: comforts.redraws,
  gifts,
  unlocks,
  stretch,
})

const paid = (profile: Profile, price: number | null): Profile => {
  if (price === null || price > profile.ashes) throw new Error('This cannot be bought with these ashes')
  return { ...profile, ashes: profile.ashes - price }
}

// Of the next step, null once all are held.
export const giftPriceOf = ({ gifts }: Profile, id: GiftId): number | null => GIFTS[id].prices[gifts[id]] ?? null

export const comfortPriceOf = ({ comforts }: Profile, id: ComfortId): number | null => COMFORTS[id].prices[comforts[id]] ?? null

export const unlockPriceOf = ({ unlocks }: Profile, id: UnlockId): number | null => (unlocks.includes(id) ? null : UNLOCKS[id].price)

export const buyGift = (profile: Profile, id: GiftId): Profile => ({
  ...paid(profile, giftPriceOf(profile, id)),
  gifts: { ...profile.gifts, [id]: profile.gifts[id] + 1 },
})

export const buyComfort = (profile: Profile, id: ComfortId): Profile => ({
  ...paid(profile, comfortPriceOf(profile, id)),
  comforts: { ...profile.comforts, [id]: profile.comforts[id] + 1 },
})

export const buyUnlock = (profile: Profile, id: UnlockId): Profile => ({
  ...paid(profile, unlockPriceOf(profile, id)),
  unlocks: [...profile.unlocks, id],
})
