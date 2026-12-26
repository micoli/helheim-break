import type { Part } from './mesh.ts'
import * as beasts from './models/beasts.ts'
import * as people from './models/people.ts'
import * as props from './models/props.ts'
import * as weapons from './models/weapons.ts'

const kebab = (name: string) => name.replace(/[A-Z]/g, (upper) => `-${upper.toLowerCase()}`)

export const MODELS: Record<string, () => Part[]> = Object.fromEntries(
  Object.entries({ ...people, ...beasts, ...weapons, ...props }).map(([name, make]) => [kebab(name), make]),
)
