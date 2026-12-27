import type { Part } from './mesh.ts'
import * as beasts from './models/beasts.ts'
import * as bosses from './models/bosses.ts'
import * as foes from './models/foes.ts'
import * as heroes from './models/heroes.ts'
import * as people from './models/people.ts'
import * as props from './models/props.ts'
import * as scenery from './models/scenery.ts'
import * as weapons from './models/weapons.ts'
import * as worn from './models/worn.ts'

const kebab = (name: string) => name.replace(/[A-Z]/g, (upper) => `-${upper.toLowerCase()}`)

export const MODELS: Record<string, () => Part[]> = Object.fromEntries(
  Object.entries({ ...people, ...heroes, ...foes, ...bosses, ...beasts, ...weapons, ...worn, ...props, ...scenery }).map(([name, make]) => [
    kebab(name),
    make,
  ]),
)
