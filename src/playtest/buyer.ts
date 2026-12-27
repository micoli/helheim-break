import type { Offer, Piece, Slot } from '../shared/world/equipment.ts'
import { SLOTS } from '../shared/world/equipment.ts'
import type { Run } from '../shared/world/run.ts'
import { buyOffer, costOfOffer, upgradeCostOf, upgradePiece } from '../shared/world/shop.ts'
import type { HeroSheet } from '../shared/world/state.ts'

// What an effect is worth to a player who does not compute, in levels.
const EFFECT_WORTH = 2.5

const worthOf = (piece: Piece | null): number => (piece ? piece.level + piece.effects.length * EFFECT_WORTH : 0)

interface Deal {
  gain: number
  cost: number
  take: (run: Run) => Run
}

const offerDeal = (offer: Offer, index: number, sheet: HeroSheet): Deal => ({
  // Whoever is used to a weapon keeps it.
  gain: offer.slot === 'weapon' && offer.weapon !== sheet.weapon ? 0 : worthOf(offer.piece) - worthOf(sheet.equipment[offer.slot]),
  cost: costOfOffer(offer, sheet),
  take: (run) => buyOffer(run, index),
})

const upgradeDeal = (slot: Slot, sheet: HeroSheet): Deal | null => {
  const cost = upgradeCostOf(slot, sheet)
  return cost === null ? null : { gain: 1, cost, take: (run) => upgradePiece(run, slot) }
}

const bestDeal = ({ halt, heroes, hacksilver }: Run): Deal | null => {
  const [sheet] = heroes as [HeroSheet]
  const deals = [
    ...halt!.offers.map((offer, index) => offer && offerDeal(offer, index, sheet)),
    ...SLOTS.map((slot) => upgradeDeal(slot, sheet)),
  ].filter((deal) => deal !== null)
  const rate = ({ gain, cost }: Deal) => gain / Math.max(1, cost)
  return deals.filter(({ gain, cost }) => gain > 0 && cost <= hacksilver).sort((a, b) => rate(b) - rate(a))[0] ?? null
}

// Buys what raises the hero most for its price, until nothing more can be paid.
export const spend = (run: Run): { run: Run; deals: number } => {
  let [current, deals] = [run, 0]
  for (let deal = bestDeal(current); deal; deal = bestDeal(current)) {
    current = deal.take(current)
    deals++
  }
  return { run: current, deals }
}
