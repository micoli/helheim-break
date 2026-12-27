import { describe, expect, it } from 'vitest'
import { CLASS_NAMES, CLASSES } from './classes.ts'
import { EFFECT_IDS, effectOf, effectsFor } from './effects.ts'
import { ELEMENTS, TRIGGERS } from './elements.ts'
import { drawOffers, NO_EQUIPMENT, OFFERS, type Piece, rarityOf, SLOTS } from './equipment.ts'
import { FLOORS } from './fight.ts'
import { carrying, sheetOf } from './hero.fixture.ts'
import { statsOf } from './stats.ts'

const level = (of: number): Piece => ({ level: of, effects: [] })
const draws = Array.from({ length: 200 }, (_, state) => ({ state: state * 7919 }))

describe('equipment', () => {
  it('sets figures by its level, in every slot', () => {
    const bare = statsOf(sheetOf())
    const wornAt = (of: number) =>
      statsOf(sheetOf({ equipment: { weapon: level(of), armour: level(of), boots: level(of), amulet: level(of) } }))
    const [first, tenth] = [wornAt(1), wornAt(10)]
    expect(first.damage).toBe(bare.damage)
    for (const figure of ['speed', 'dashDamage', 'special', 'healing'] as const) {
      expect(first[figure], figure).toBeGreaterThan(bare[figure])
      expect(tenth[figure], figure).toBeGreaterThan(first[figure])
    }
    expect(tenth.damage).toBeGreaterThan(first.damage)
    expect(tenth.taken).toBeLessThan(first.taken)
    expect(first.taken).toBeLessThan(bare.taken)
  })

  it('stays playable at any level', () => {
    const { taken, speed, dashRecharge } = statsOf(sheetOf({ equipment: { ...NO_EQUIPMENT, armour: level(FLOORS), boots: level(FLOORS) } }))
    expect(taken).toBeGreaterThan(0.5)
    expect(speed).toBeLessThan(1.3)
    expect(dashRecharge).toBeGreaterThan(0.6)
  })

  it('has a rarity told by its number of effects', () => {
    expect([[], ['sharp'], ['sharp', 'swift']].map((effects) => rarityOf({ level: 1, effects: effects as Piece['effects'] }))).toEqual([
      'simple',
      'rare',
      'epic',
    ])
  })
})

describe('effects', () => {
  it('are the sixteen former upgrades, each in a slot, enough of them for an epic piece in every slot', () => {
    expect(EFFECT_IDS).toHaveLength(16)
    for (const id of EFFECT_IDS) expect(effectOf(id).slots.length, id).toBeGreaterThan(0)
    for (const slot of SLOTS) expect(effectsFor(slot).length, slot).toBeGreaterThanOrEqual(2)
  })

  it('all change something', () => {
    const { elements: _, ...bare } = statsOf(sheetOf())
    for (const id of EFFECT_IDS) expect(statsOf(sheetOf({ equipment: carrying(id) })), id).not.toMatchObject(bare)
  })

  it('bring each element by each trigger once', () => {
    const pairs = EFFECT_IDS.map((id) => `${effectOf(id).trigger} ${effectOf(id).element}`)
    expect(new Set(pairs).size).toBe(TRIGGERS.length * ELEMENTS.length)
  })
})

describe('the offers of a halt', () => {
  it('are three pieces for different slots, that the class can use', () => {
    for (const name of CLASS_NAMES) {
      for (const chance of draws) {
        const offers = drawOffers({ ...chance }, 4, sheetOf({ class: name }))
        expect(new Set(offers.map(({ slot }) => slot)).size).toBe(OFFERS)
        for (const offer of offers) {
          if (offer.slot === 'weapon') expect(CLASSES[name].weapons).toContain(offer.weapon)
          for (const id of offer.piece.effects) expect(effectOf(id).slots).toContain(offer.slot)
          expect(new Set(offer.piece.effects).size).toBe(offer.piece.effects.length)
        }
      }
    }
  })

  it('get better with floors, in level and in rarity', () => {
    const averageOn = (floor: number, of: (piece: Piece) => number) =>
      draws.flatMap((chance) => drawOffers({ ...chance }, floor, sheetOf()).map(({ piece }) => of(piece))).reduce((a, b) => a + b, 0)
    for (const of of [(piece: Piece) => piece.level, (piece: Piece) => piece.effects.length])
      expect(averageOn(9, of)).toBeGreaterThan(averageOn(1, of))
  })

  it('never hold a revival already used', () => {
    const used = draws.flatMap((chance) => drawOffers({ ...chance }, 9, sheetOf({ revivesUsed: 1 })).flatMap(({ piece }) => piece.effects))
    expect(used).not.toContain('revival')
  })
})
