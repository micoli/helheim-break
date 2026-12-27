import { describe, expect, it } from 'vitest'
import { STARTING_HACKSILVER, WEAPON_PRICES } from './hacksilver.ts'
import { costOf, isArmed, isWithin, NO_PURCHASE, withClass } from './purchase.ts'
import { WEAPON_NAMES } from './weapons.ts'

describe('a purchase', () => {
  it('costs nothing until a weapon is chosen, then its price', () => {
    expect(costOf(NO_PURCHASE)).toBe(0)
    expect(isArmed(NO_PURCHASE)).toBe(false)
    for (const weapon of WEAPON_NAMES) {
      expect(costOf({ weapon })).toBe(WEAPON_PRICES[weapon])
      expect(isArmed({ class: 'berserker', weapon })).toBe(true)
    }
  })

  it('may take all the hacksilver held, not more', () => {
    expect(isWithin({ class: 'berserker', weapon: 'axe' }, WEAPON_PRICES.axe)).toBe(true)
    expect(isWithin({ class: 'berserker', weapon: 'axe' }, WEAPON_PRICES.axe - 1)).toBe(false)
  })

  it('leaves enough of the hacksilver of the start for another simple piece, whatever the weapon', () => {
    for (const weapon of WEAPON_NAMES) {
      expect(WEAPON_PRICES[weapon]).toBeGreaterThanOrEqual(40)
      expect(WEAPON_PRICES[weapon]).toBeLessThanOrEqual(70)
      expect(STARTING_HACKSILVER - WEAPON_PRICES[weapon]).toBeGreaterThanOrEqual(40)
    }
  })

  it('gives back a weapon the new class cannot use, and keeps the others', () => {
    expect(withClass({ class: 'berserker', weapon: 'axe' }, 'scout')).toEqual({ class: 'scout', weapon: null })
    expect(withClass({ class: 'berserker', weapon: 'sword' }, 'volva')).toEqual({ class: 'volva', weapon: 'sword' })
  })
})
