import { ATTACK, HERO } from './rules.ts'

export const ATTRIBUTES = ['strength', 'speed', 'dexterity', 'magic'] as const
export type Attribute = (typeof ATTRIBUTES)[number]
export type Attributes = Record<Attribute, number>

export const BERSERKER: Attributes = { strength: 8, speed: 4, dexterity: 4, magic: 4 }
export const NO_POINTS: Attributes = { strength: 0, speed: 0, dexterity: 0, magic: 0 }

interface Rate {
  // Null for the one the weapon follows.
  attribute: Attribute | null
  // What it is worth when the attribute is at `from`.
  base: number
  from: number
  // Either so much for each point, or closer and closer to `most`, half of it being reached after `half` points.
  gain: { per: number } | { most: number; half: number }
}

// What must stay playable on the hundredth floor has a limit; damage and health have none.
const RATES = {
  damage: { attribute: null, base: 1, from: 8, gain: { per: 0.04 } },
  maxHealth: { attribute: 'strength', base: HERO.health, from: 8, gain: { per: 4 } },
  push: { attribute: 'strength', base: 1, from: 8, gain: { most: 1, half: 40 } },
  haste: { attribute: 'speed', base: 1, from: 4, gain: { most: 0.6, half: 35 } },
  speed: { attribute: 'speed', base: 1, from: 4, gain: { most: 0.4, half: 30 } },
  dashRecharge: { attribute: 'speed', base: 1, from: 4, gain: { most: -0.35, half: 30 } },
  dashDamage: { attribute: 'speed', base: 0.2, from: 4, gain: { per: 0.05 } },
  critical: { attribute: 'dexterity', base: 0.05, from: 4, gain: { most: 0.6, half: 25 } },
  criticalDamage: { attribute: 'dexterity', base: 2, from: 4, gain: { per: 0.04 } },
  special: { attribute: 'magic', base: 1, from: 4, gain: { per: 0.08 } },
  radius: { attribute: 'magic', base: 1, from: 4, gain: { most: 0.5, half: 30 } },
  recharge: { attribute: 'magic', base: 1, from: 4, gain: { most: -0.45, half: 30 } },
} satisfies Record<string, Rate>

export type Figure = keyof typeof RATES
export type Figures = Record<Figure, number>

const FIGURES = Object.keys(RATES) as Figure[]

const attributeOf = (figure: Figure, weapon: Attribute): Attribute => RATES[figure].attribute ?? weapon

export const figuresOf = (attributes: Attributes, weapon: Attribute = ATTACK.attribute): Figures => {
  const valueOf = (figure: Figure): number => {
    const { base, from, gain }: Rate = RATES[figure]
    const points = attributes[attributeOf(figure, weapon)] - from
    return base + ('per' in gain ? gain.per * points : (gain.most * points) / (gain.half + points))
  }
  return Object.fromEntries(FIGURES.map((figure) => [figure, valueOf(figure)])) as Figures
}

// The figures an attribute acts on.
export const figuresUnder = (attribute: Attribute, weapon: Attribute = ATTACK.attribute): Figure[] =>
  FIGURES.filter((figure) => attributeOf(figure, weapon) === attribute)

export const pointsIn = (attributes: Attributes): number => ATTRIBUTES.reduce((sum, attribute) => sum + attributes[attribute], 0)

export const withPoints = (attributes: Attributes, points: Attributes): Attributes => ({
  strength: attributes.strength + points.strength,
  speed: attributes.speed + points.speed,
  dexterity: attributes.dexterity + points.dexterity,
  magic: attributes.magic + points.magic,
})
