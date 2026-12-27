import { describe, expect, it } from 'vitest'
import { ROOMS } from '../room/rooms.ts'
import { NO_EQUIPMENT, type Offer } from './equipment.ts'
import { priceOf, resaleOf } from './hacksilver.ts'
import { sheetOf } from './hero.fixture.ts'
import { type Run, startRun } from './run.ts'
import { buyOffer, costOfOffer, offerPriceOf, offersAt, redrawCostOf, redrawOffers, upgradeCostOf, upgradePiece } from './shop.ts'

const VEST: Offer = { slot: 'armour', piece: { level: 2, effects: ['vigour'] } }
const AXE: Offer = { slot: 'weapon', weapon: 'axe', piece: { level: 2, effects: [] } }

const haltWith = (offers: (Offer | null)[], hacksilver = 1000): Run => ({
  ...startRun(5, ROOMS, { class: 'berserker', weapon: 'sword', worn: [] }),
  heroes: [sheetOf({ health: 50 })],
  halt: { points: 0, offers, redraws: 0 },
  hacksilver,
})

describe('the shop of a halt', () => {
  it('replaces the piece worn, sold back at half its price', () => {
    const first = buyOffer(haltWith([VEST, AXE]), 0)
    expect(first.heroes[0]!.equipment.armour).toEqual(VEST.piece)
    expect(first.hacksilver).toBe(1000 - priceOf('armour', 'sword', VEST.piece))
    expect(first.halt!.offers).toEqual([null, AXE])
    const second = buyOffer(first, 1)
    expect(second.heroes[0]).toMatchObject({ weapon: 'axe', equipment: { weapon: AXE.piece } })
    const paid = first.hacksilver - second.hacksilver
    expect(paid).toBe(priceOf('weapon', 'axe', AXE.piece) - resaleOf(priceOf('weapon', 'sword', NO_EQUIPMENT.weapon)))
  })

  it('raises the health held as much as the most', () => {
    expect(buyOffer(haltWith([VEST]), 0).heroes[0]!.health).toBe(70)
  })

  it('refuses what is sold, too dear, or asked outside a halt', () => {
    const cost = costOfOffer(VEST, sheetOf())
    expect(buyOffer(haltWith([VEST], cost), 0).hacksilver).toBe(0)
    expect(() => buyOffer(haltWith([VEST], cost - 1), 0)).toThrow()
    expect(() => buyOffer(haltWith([null]), 0)).toThrow()
    expect(() => buyOffer({ ...haltWith([VEST]), halt: null }, 0)).toThrow()
  })

  it('upgrades a piece worn, for less than a new one', () => {
    const run = haltWith([])
    const cost = upgradeCostOf('weapon', run.heroes[0]!)!
    expect(cost).toBeLessThan(offerPriceOf({ slot: 'weapon', weapon: 'sword', piece: { level: 2, effects: [] } }, run.heroes[0]!))
    const upgraded = upgradePiece(run, 'weapon')
    expect(upgraded.heroes[0]!.equipment.weapon.level).toBe(2)
    expect(upgraded.hacksilver).toBe(1000 - cost)
    expect(upgradeCostOf('weapon', upgraded.heroes[0]!)).toBeGreaterThan(cost)
    expect(() => upgradePiece(run, 'boots')).toThrow()
  })

  it('draws offers again at a price that doubles each time', () => {
    let run = haltWith([VEST])
    const first = redrawCostOf(run)
    for (const times of [1, 2, 4]) {
      expect(redrawCostOf(run)).toBe(first * times)
      const next = redrawOffers(run)
      expect(next.hacksilver).toBe(run.hacksilver - first * times)
      expect(next.halt!.offers).not.toEqual(run.halt!.offers)
      run = next
    }
    expect(() => redrawOffers({ ...run, hacksilver: 0 })).toThrow()
  })

  it('gives the same offers to whoever loads the run again', () => {
    const run = haltWith([])
    const loaded: Run = JSON.parse(JSON.stringify(run))
    expect(offersAt(loaded, 0, loaded.heroes[0]!)).toEqual(offersAt(run, 0, run.heroes[0]!))
    expect(redrawOffers(loaded).halt).toEqual(redrawOffers(run).halt)
  })
})
