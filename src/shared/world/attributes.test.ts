import { describe, expect, it } from 'vitest'
import { ATTRIBUTES, type Attribute, type Figure, figuresOf, figuresUnder, NO_POINTS, withPoints } from './attributes.ts'
import { CLASSES } from './classes.ts'
import { HERO } from './rules.ts'

const BERSERKER = CLASSES.berserker.attributes

// Those of the 99 halts of a whole climb.
const ALL_POINTS = 198
const FEWER_IS_BETTER: Figure[] = ['dashRecharge', 'recharge']
const withAll = (attribute: Attribute, points: number) =>
  figuresOf(withPoints(BERSERKER, { ...NO_POINTS, [attribute]: points }), 'strength')

describe('attributes', () => {
  it('leave the figures of the rules to a starting berserker', () => {
    expect(figuresOf(BERSERKER, 'strength')).toMatchObject({
      damage: 1,
      maxHealth: HERO.health,
      push: 1,
      haste: 1,
      speed: 1,
      special: 1,
      radius: 1,
    })
  })

  it('improve all of their figures with each point, and no other', () => {
    for (const attribute of ATTRIBUTES) {
      const mine = figuresUnder(attribute, 'strength')
      for (let points = 1; points <= ALL_POINTS; points++) {
        const [before, after] = [withAll(attribute, points - 1), withAll(attribute, points)]
        for (const figure of Object.keys(after) as Figure[]) {
          const gain = (after[figure] - before[figure]) * (FEWER_IS_BETTER.includes(figure) ? -1 : 1)
          if (mine.includes(figure)) expect(gain, figure).toBeGreaterThan(0)
          else expect(after[figure], figure).toBe(before[figure])
        }
      }
    }
  })

  it('stay playable with every point of a climb in one of them', () => {
    const [strength, speed, dexterity, magic] = ATTRIBUTES.map((attribute) => withAll(attribute, ALL_POINTS))
    expect(strength!.push).toBeLessThan(2)
    expect(speed!.speed).toBeLessThan(1.4)
    expect(speed!.haste).toBeLessThan(1.6)
    expect(speed!.dashRecharge).toBeGreaterThan(0.65)
    expect(dexterity!.critical).toBeLessThan(0.65)
    expect(magic!.radius).toBeLessThan(1.5)
    expect(magic!.recharge).toBeGreaterThan(0.55)
  })

  it('give the damage of the attack to the attribute of the weapon', () => {
    const agile = { ...BERSERKER, dexterity: 13 }
    expect(figuresOf(agile, 'strength').damage).toBe(1)
    expect(figuresOf(agile, 'dexterity').damage).toBeCloseTo(1.2)
    expect(figuresUnder('dexterity', 'dexterity')).toContain('damage')
    expect(figuresUnder('strength', 'dexterity')).not.toContain('damage')
  })
})
