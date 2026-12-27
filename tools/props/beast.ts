import { box, type Color, cyl } from './kit.ts'
import { move, type Part, rotate, type Vec3 } from './mesh.ts'
import { flowing, limb } from './organic.ts'

// Bones are given as the game sees them, models are built Z up with the front on -Y.
export const pivotOf = ([side, up, ahead]: readonly [number, number, number]): Vec3 => [side, -ahead, up]

type Station = readonly [ahead: number, up: number, radius: number]
// Narrower than tall.
export const flesh = (stations: readonly Station[], color: Color, narrow = 1, sides = 12, steps = 3): Part => {
  const part = limb(
    flowing(stations, steps).map(([ahead, up, radius]) => [0, -ahead, up, radius]),
    color,
    sides,
  )
  return { ...part, vertices: part.vertices.map(([x, y, z]) => [x * narrow, y, z]) }
}

export const at = (part: Part, side: number, up: number, ahead: number) => move(part, side, -ahead, up)

// A block that narrows ahead, from its back end.
export const wedge = (width: number, height: number, length: number, color: Color, taper: readonly [number, number] = [1, 1]) =>
  rotate(box(0, 0, 0, width, height, length, color, taper), 90, 'X')

// A tuft or a fang, leaning back by some degrees.
export const spike = (side: number, up: number, ahead: number, radius: number, length: number, lean: number, color: Color, sides = 4) =>
  at(rotate(cyl(0, 0, 0, radius, length, color, sides, radius * 0.1), -lean, 'X'), side, up, ahead)
