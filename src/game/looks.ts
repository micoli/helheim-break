import type { BossName } from '../shared/world/bosses.ts'
import type { ClassName } from '../shared/world/classes.ts'
import type { Enemy } from '../shared/world/state.ts'
import { enemyAttitude } from './attitudes.ts'
import { HOUND } from './hound.ts'
import { houndAttitude } from './houndAttitude.ts'
import type { Anatomy, Attitude } from './motion.ts'
import { PERSON } from './person.ts'

interface Look {
  // Named after its file.
  model: string
  scale: number
  // Above the ground, once to scale.
  height: number
  anatomy: Anatomy
  attitudeOf: (enemy: Enemy) => Attitude
}

const person = (model: string, scale = 1): Look => ({ model, scale, height: 1.9 * scale, anatomy: PERSON, attitudeOf: enemyAttitude })

const LOOKS: Record<Exclude<Enemy['kind'], 'boss'> | BossName, Look> = {
  rusher: person('rusher'),
  shooter: person('shooter'),
  brute: person('brute', 1.35),
  garm: { model: 'garm', scale: 1.55, height: 3, anatomy: HOUND, attitudeOf: houndAttitude },
}

export const FOE_MODELS = Object.values(LOOKS).map(({ model }) => model)

// Named after their files.
export const HERO_MODELS: Record<ClassName, string> = { berserker: 'hero', scout: 'scout', hunter: 'hunter', volva: 'volva' }

export const lookOf = ({ kind, boss }: Enemy): Look => LOOKS[kind === 'boss' ? boss! : kind]
