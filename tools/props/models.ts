import type { Part } from './mesh.ts'
import * as people from './models/people.ts'
import * as props from './models/props.ts'

const kebab = (name: string) => name.replace(/[A-Z]/g, (upper) => `-${upper.toLowerCase()}`)

export const MODELS: Record<string, () => Part[]> = Object.fromEntries(
  Object.entries({ ...people, ...props }).map(([name, make]) => [kebab(name), make]),
)
