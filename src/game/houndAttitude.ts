import { warningOf } from '../shared/world/enemy.ts'
import { type MoveName, moveOf, TRACKING } from '../shared/world/rules.ts'
import type { Enemy } from '../shared/world/state.ts'
import type { HoundStance } from './hound.ts'
import type { Attitude } from './motion.ts'

interface Gesture {
  warning: HoundStance
  blow: HoundStance
  seconds: number
}

const GESTURES: Partial<Record<MoveName, Gesture>> = {
  bite: { warning: 'snarl', blow: 'bite', seconds: 0.4 },
  leap: { warning: 'crouch', blow: 'land', seconds: 0.45 },
  rush: { warning: 'scrape', blow: 'gallop', seconds: 0 },
  whirl: { warning: 'coil', blow: 'spin', seconds: 0.45 },
  howl: { warning: 'inhale', blow: 'howl', seconds: 0.8 },
  'fire-whirl': { warning: 'coil', blow: 'spin', seconds: 0.45 },
  embers: { warning: 'inhale', blow: 'howl', seconds: 0.8 },
}
// What a warning needs to be told apart at a glance.
const SET = 0.35

const gestureOf = (enemy: Enemy): [stance: HoundStance, progress: number] => {
  const { state, age, stun, move } = enemy
  if (state === 'stunned') return ['stagger', age / stun]
  if (state === 'raging') return ['roar', 0]
  const gesture = move && GESTURES[move]
  if (!gesture) return ['prowl', 0]
  if (state === 'warning') {
    const share = age / warningOf(enemy)
    if (moveOf(move).leap && share > TRACKING) return ['leap', (share - TRACKING) / (1 - TRACKING)]
    return [gesture.warning, Math.min(1, share / SET)]
  }
  const { charge, lasts } = moveOf(move)
  const since = state === 'striking' ? age : lasts + age
  if (charge) return [state === 'striking' ? gesture.blow : 'pant', 0]
  // The blow has just landed: the gesture is shown from the moment it whips through.
  if (since < gesture.seconds) return [gesture.blow, Math.min(1, 0.25 + since / gesture.seconds)]
  return ['pant', 0]
}

export const houndAttitude = (enemy: Enemy): Attitude => {
  const { enraged: fierce } = enemy
  const [stance, progress] = gestureOf(enemy)
  return { stance, progress, mirrored: false, gait: fierce ? 'run' : 'walk', fierce }
}
