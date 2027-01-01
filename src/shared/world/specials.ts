import { radians } from '../geometry/angle.ts'

interface Cast {
  // When it lands, then when the hero may act again.
  lands: number
  ends: number
  recharge: number
  damage: number
  push: number
  // Which enemies it interrupts: see the poise of each.
  weight: number
  // Around the hero, a line or an arrow: what magic widens.
  radius: number
}

export type Special = Cast &
  (
    | { kind: 'whirl' }
    // The hero crosses the room at once, as far as this.
    | { kind: 'flash'; length: number; safeSeconds: number }
    // An enemy is hit by one arrow at most.
    | { kind: 'fan'; arrows: number; half: number; range: number; speed: number }
    // Hurts every so often whoever stands in it, who only keeps this share of their pace.
    | { kind: 'runes'; lasts: number; every: number; pace: number }
  )

export type SpecialName = Special['kind']

export const SPECIALS: { [K in SpecialName]: Extract<Special, { kind: K }> } = {
  whirl: { kind: 'whirl', lands: 0.16, ends: 0.42, radius: 3.2, damage: 28, push: 9, weight: 1, recharge: 6 },
  flash: { kind: 'flash', lands: 0.1, ends: 0.28, radius: 1.1, damage: 12, push: 0, weight: 2, recharge: 5.5, length: 8, safeSeconds: 0.8 },
  fan: {
    kind: 'fan',
    lands: 0.14,
    ends: 0.4,
    radius: 0.2,
    damage: 17,
    push: 4,
    weight: 1,
    recharge: 7,
    arrows: 7,
    half: radians(36),
    range: 8,
    speed: 20,
  },
  runes: {
    kind: 'runes',
    lands: 0.2,
    ends: 0.42,
    radius: 3.4,
    damage: 4.5,
    push: 0,
    weight: 0,
    recharge: 4.5,
    lasts: 4,
    every: 0.5,
    pace: 0.2,
  },
}
