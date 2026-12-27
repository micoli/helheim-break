import { specialOf } from '../shared/world/cast.ts'
import { warningOf } from '../shared/world/enemy.ts'
import { DASH, moveOf } from '../shared/world/rules.ts'
import type { SpecialName } from '../shared/world/specials.ts'
import type { Enemy, Hero } from '../shared/world/state.ts'
import { type Blow, WEAPONS } from '../shared/world/weapons.ts'
import { ARMS } from './arms.ts'
import type { Attitude } from './motion.ts'
import type { PersonStance } from './person.ts'

const STRIKE_SECONDS = 0.4
const at = (stance: PersonStance, progress = 0, mirrored = false): Attitude => ({ stance, progress, mirrored, gait: 'run', fierce: false })

// How far into its gesture a blow lands, however long its weapon is drawn back.
const LANDED = 0.3
const gestureAt = (age: number, { lands, ends }: Blow): number =>
  age < lands ? (age / lands) * LANDED : LANDED + ((age - lands) / (ends - lands)) * (1 - LANDED)

const CASTS: Record<SpecialName, PersonStance> = { whirl: 'spin', flash: 'dash', fan: 'shoot', runes: 'smash' }

export const heroAttitude = (hero: Hero, haste: number): Attitude => {
  const { action, isDown, weapon } = hero
  if (isDown) return at('down')
  if (!action) return at('fight')
  if (action.kind === 'dash') return at('dash', action.age / DASH.seconds)
  if (action.kind === 'special') {
    const { kind, ends } = specialOf(hero)
    return at(CASTS[kind], action.age / ends)
  }
  const { gesture, mirrored } = ARMS[weapon].blows[action.blow]!
  return at(gesture, gestureAt(action.age * haste, WEAPONS[weapon].blows[action.blow]!), mirrored)
}

const gestureOf = (enemy: Enemy): Attitude => {
  const { state, age, move, kind, stun } = enemy
  if (state === 'stunned') return at('stagger', age / stun)
  if (state === 'appearing') return at('fight')
  if (!move) return at('fight')
  if (kind === 'shooter') return at('aim')
  if (state === 'warning') return at('wind', Math.min(1, (age / warningOf(enemy)) * 1.6))
  const { charge, lasts } = moveOf(move)
  if (charge && state === 'striking') return at('charge')
  // The blow has just landed: the gesture is shown from the moment it whips through.
  const since = state === 'striking' ? age : lasts + age
  if (charge) return at('fight')
  return at('slash', Math.min(1, 0.3 + since / STRIKE_SECONDS))
}

export const enemyAttitude = (enemy: Enemy): Attitude => ({ ...gestureOf(enemy), gait: enemy.kind === 'brute' ? 'walk' : 'run' })
