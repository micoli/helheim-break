import { warningOf } from '../shared/world/enemy.ts'
import { BLOWS, DASH, moveOf, SPECIAL } from '../shared/world/rules.ts'
import type { Enemy, Hero } from '../shared/world/state.ts'
import type { Attitude } from './figure.ts'
import type { Stance } from './pose.ts'

const STRIKE_SECONDS = 0.4
const at = (stance: Stance, progress = 0, mirrored = false): Attitude => ({ stance, progress, mirrored })

export const heroAttitude = ({ action, isDown }: Hero, haste: number): Attitude => {
  if (isDown) return at('down')
  if (!action) return at('fight')
  if (action.kind === 'dash') return at('dash', action.age / DASH.seconds)
  if (action.kind === 'special') return at('spin', action.age / SPECIAL.ends)
  const progress = (action.age * haste) / BLOWS[action.blow]!.ends
  return action.blow === 2 ? at('smash', progress) : at('slash', progress, action.blow === 1)
}

const isCast = ({ move }: Enemy) => move === 'nova' || move === 'summon' || move === 'volley'

export const enemyAttitude = (enemy: Enemy): Attitude => {
  const { state, age, move, kind, stun } = enemy
  if (state === 'stunned') return at('stagger', age / stun)
  if (state === 'raging') return at('roar')
  if (state === 'appearing') return at('fight')
  if (!move) return at('fight')
  if (kind === 'shooter') return at('aim')
  if (state === 'warning') return at(isCast(enemy) ? 'cast' : 'wind', Math.min(1, (age / warningOf(enemy)) * 1.6))
  const { charge, lasts } = moveOf(move)
  if (charge && state === 'striking') return at('charge')
  // The blow has just landed: the gesture is shown from the moment it whips through.
  const since = state === 'striking' ? age : lasts + age
  if (charge) return at('fight')
  return at(isCast(enemy) || move === 'stomp' ? 'smash' : 'slash', Math.min(1, 0.3 + since / STRIKE_SECONDS))
}
