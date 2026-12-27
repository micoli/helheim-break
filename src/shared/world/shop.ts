import { drawOffers, type Equipment, type Offer, type Slot, withOffer } from './equipment.ts'
import { priceOf, redrawPriceOn, resaleOf, upgradePriceOf } from './hacksilver.ts'
import { isAtGate, type Run } from './run.ts'
import type { HeroSheet } from './state.ts'
import { statsOf } from './stats.ts'

// What a halt sells but for heals, which are in the rules of the run.

const offerAt = ({ halt }: Run, index: number): Offer | null => halt?.offers[index] ?? null

const weaponOf = (offer: Offer, sheet: HeroSheet) => (offer.slot === 'weapon' ? offer.weapon : sheet.weapon)

export const offerPriceOf = (offer: Offer, sheet: HeroSheet): number => priceOf(offer.slot, weaponOf(offer, sheet), offer.piece)

// What the piece worn there is sold back for.
export const resaleFor = (slot: Slot, { equipment, weapon }: HeroSheet): number => {
  const worn = equipment[slot]
  return worn ? resaleOf(priceOf(slot, weapon, worn)) : 0
}

// Below zero when the piece sold back is worth more.
export const costOfOffer = (offer: Offer, sheet: HeroSheet): number => offerPriceOf(offer, sheet) - resaleFor(offer.slot, sheet)

// Raises the health held as much as the most, which may also go down.
const dressed = (before: HeroSheet, after: HeroSheet): HeroSheet => {
  const [from, to] = [statsOf(before).maxHealth, statsOf(after).maxHealth]
  return { ...after, health: Math.min(to, before.health + Math.max(0, to - from)) }
}

const paid = (run: Run, cost: number, hero: HeroSheet): Run => ({
  ...run,
  hacksilver: run.hacksilver - cost,
  heroes: [hero, ...run.heroes.slice(1)],
})

export const buyOffer = (run: Run, index: number): Run => {
  const [sheet] = run.heroes as [HeroSheet]
  const offer = offerAt(run, index)
  if (!run.halt || !offer || costOfOffer(offer, sheet) > run.hacksilver) throw new Error('This piece cannot be bought')
  const offers = run.halt.offers.map((each, i) => (i === index ? null : each))
  return { ...paid(run, costOfOffer(offer, sheet), dressed(sheet, withOffer(sheet, offer))), halt: { ...run.halt, offers } }
}

// Null when nothing is worn there.
export const upgradeCostOf = (slot: Slot, { equipment, weapon }: HeroSheet): number | null => {
  const worn = equipment[slot]
  return worn && upgradePriceOf(slot, weapon, worn)
}

export const upgradePiece = (run: Run, slot: Slot): Run => {
  const [sheet] = run.heroes as [HeroSheet]
  const cost = upgradeCostOf(slot, sheet)
  if (!run.halt || cost === null || cost > run.hacksilver) throw new Error('This piece cannot be upgraded')
  return paid(run, cost, { ...sheet, equipment: raised(sheet.equipment, slot) })
}

export const raised = (equipment: Equipment, slot: Slot): Equipment => {
  const worn = equipment[slot]
  return worn ? { ...equipment, [slot]: { ...worn, level: worn.level + 1 } } : equipment
}

// Those left at this halt before the first one paid for.
export const freeRedrawsLeft = ({ halt, freeRedraws }: Run): number => Math.max(0, freeRedraws - (halt?.redraws ?? 0))

export const redrawCostOf = (run: Run): number =>
  freeRedrawsLeft(run) ? 0 : redrawPriceOn(run.floor, (run.halt?.redraws ?? 0) - run.freeRedraws)

// Drawn from the run and the number of draws, so that closing the game changes nothing.
export const offersAt = (run: Run, redraws: number, sheet: HeroSheet): Offer[] => {
  const chance = { state: (run.chance.state ^ (0x2f6e2b1 + redraws * 0x9e3779b9)) >>> 0 }
  return drawOffers(chance, run.floor, sheet, run.unlocks, isAtGate(run))
}

export const redrawOffers = (run: Run): Run => {
  const cost = redrawCostOf(run)
  if (!run.halt || cost > run.hacksilver) throw new Error('Offers cannot be drawn again')
  const redraws = run.halt.redraws + 1
  return { ...run, hacksilver: run.hacksilver - cost, halt: { ...run.halt, redraws, offers: offersAt(run, redraws, run.heroes[0]!) } }
}
