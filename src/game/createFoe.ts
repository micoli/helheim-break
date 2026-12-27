import { enemyAttitude } from './attitudes.ts'
import type { Foe } from './foe.ts'
import { HOUND } from './hound.ts'
import { houndAttitude } from './houndAttitude.ts'
import type { Look } from './looks.ts'
import { PERSON } from './person.ts'
import { PosedFoe } from './posedFoe.ts'
import { Puppet } from './puppet.ts'

export const createFoe = (look: Look): Foe => {
  if (look.posed === null) return new Puppet(look.model, look.scale, look.shadow, look.sinks)
  if (look.posed === 'hound') return new PosedFoe(look.model, HOUND, look.scale, houndAttitude)
  return new PosedFoe(look.model, PERSON, look.scale, enemyAttitude)
}
