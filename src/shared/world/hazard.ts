import type { Point } from '../geometry/polygon.ts'
import type { Shape } from './rules.ts'
import type { Foe, Hazard, HazardLook, World } from './state.ts'

interface Laid {
  shape: Shape
  look: HazardLook
  facing?: number
  // Nothing for what is already there.
  fuse?: number
  lasts?: number
  damage: number
  chills?: number
  by: Foe
}

export const layHazard = (world: World, { x, y }: Point, { facing = 0, fuse = 0, lasts = 0, chills = 0, ...rest }: Laid): void => {
  world.hazards.push({ id: world.nextId++, x, y, radius: 0, facing, fuse, lasts, chills, age: 0, ...rest })
}

export const isComing = ({ age, fuse }: Hazard): boolean => age < fuse
