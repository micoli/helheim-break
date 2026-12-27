import { describe, expect, it } from 'vitest'
import { NO_EQUIPMENT, simplePiece, WORN_SLOTS } from './equipment.ts'
import { SIMPLE_PRICES, STARTING_HACKSILVER, WEAPON_PRICES } from './hacksilver.ts'
import { costOf, equipmentFrom, isArmed, isWithin, NO_PURCHASE, withClass, without, withWorn } from './purchase.ts'
import { WEAPON_NAMES } from './weapons.ts'

describe('a purchase', () => {
  it('costs nothing until a weapon is chosen, then its price', () => {
    expect(costOf(NO_PURCHASE)).toBe(0)
    expect(isArmed(NO_PURCHASE)).toBe(false)
    for (const weapon of WEAPON_NAMES) {
      expect(costOf({ weapon, worn: [] })).toBe(WEAPON_PRICES[weapon])
      expect(isArmed({ class: 'berserker', weapon, worn: [] })).toBe(true)
    }
  })

  it('may take all the hacksilver held, not more', () => {
    expect(isWithin({ class: 'berserker', weapon: 'axe', worn: [] }, WEAPON_PRICES.axe)).toBe(true)
    expect(isWithin({ class: 'berserker', weapon: 'axe', worn: [] }, WEAPON_PRICES.axe - 1)).toBe(false)
  })

  it('leaves enough of the hacksilver of the start for another simple piece, whatever the weapon', () => {
    for (const weapon of WEAPON_NAMES) {
      expect(WEAPON_PRICES[weapon]).toBeGreaterThanOrEqual(40)
      expect(WEAPON_PRICES[weapon]).toBeLessThanOrEqual(70)
      expect(STARTING_HACKSILVER - WEAPON_PRICES[weapon]).toBeGreaterThanOrEqual(40)
    }
  })

  it('gives back a weapon the new class cannot use, and keeps the others', () => {
    expect(withClass({ class: 'berserker', weapon: 'axe', worn: [] }, 'scout')).toEqual({ class: 'scout', weapon: null, worn: [] })
    expect(withClass({ class: 'berserker', weapon: 'sword', worn: [] }, 'volva')).toEqual({ class: 'volva', weapon: 'sword', worn: [] })
  })

  it('adds simple pieces at 20 to 40, one for each slot, that can be given back', () => {
    for (const slot of WORN_SLOTS) {
      expect(SIMPLE_PRICES[slot]).toBeGreaterThanOrEqual(20)
      expect(SIMPLE_PRICES[slot]).toBeLessThanOrEqual(40)
      const worn = withWorn(withWorn(NO_PURCHASE, slot), slot)
      expect(costOf(worn)).toBe(SIMPLE_PRICES[slot])
      expect(equipmentFrom(worn)).toEqual({ ...NO_EQUIPMENT, [slot]: simplePiece() })
      expect(without(worn, slot)).toEqual(NO_PURCHASE)
    }
  })
})
