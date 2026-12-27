export const ELEMENTS = ['fire', 'frost', 'lightning', 'blood'] as const
export type Element = (typeof ELEMENTS)[number]

// What puts an element on enemies: `hurt` puts it on those around a hero who takes a blow.
export const TRIGGERS = ['attack', 'special', 'dash', 'hurt'] as const
export type Trigger = (typeof TRIGGERS)[number]

export const MARK = {
  seconds: 3,
  // How long an enemy takes no element after a combination.
  spent: 2,
  // How far those around a hero who takes a blow are.
  around: 3,
}

// What an element does alone.
export const ALONE = {
  fire: { every: 0.5, damage: 1 },
  frost: { pace: 0.75, bossPace: 0.9 },
  lightning: { taken: 1.08 },
  blood: { perKill: 0.5 },
}

// Damage follows that of the attack of the hero.
export type Combination = { elements: readonly [Element, Element]; damage: number } & (
  | { kind: 'shatter'; radius: number }
  | { kind: 'wildfire'; reach: number; leaps: number }
  | { kind: 'thermal' }
  // A share of the most health of the enemy, up to a limit.
  | { kind: 'boil'; share: number; most: number }
  // Bosses are not held, but hurt more.
  | { kind: 'hold'; seconds: number; bossDamage: number }
  | { kind: 'drain'; heal: number }
)
export type CombinationName = Combination['kind']

export const COMBINATIONS: { [K in CombinationName]: Extract<Combination, { kind: K }> } = {
  shatter: { kind: 'shatter', elements: ['frost', 'lightning'], damage: 12, radius: 2.4 },
  wildfire: { kind: 'wildfire', elements: ['fire', 'lightning'], damage: 9, reach: 5, leaps: 3 },
  thermal: { kind: 'thermal', elements: ['fire', 'frost'], damage: 24 },
  boil: { kind: 'boil', elements: ['fire', 'blood'], damage: 8, share: 0.15, most: 24 },
  hold: { kind: 'hold', elements: ['frost', 'blood'], damage: 8, seconds: 1.6, bossDamage: 22 },
  drain: { kind: 'drain', elements: ['lightning', 'blood'], damage: 14, heal: 1.5 },
}

export const COMBINATION_NAMES = Object.keys(COMBINATIONS) as CombinationName[]

export const combinationOf = (a: Element, b: Element): Combination =>
  Object.values(COMBINATIONS).find(({ elements }) => a !== b && elements.includes(a) && elements.includes(b))!
