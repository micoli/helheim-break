import { distance, type Point } from '../geometry/polygon.ts'
import { areFurther, closestOn } from '../geometry/segment.ts'
import { isGround, type Room } from '../room/compile.ts'

const LONGEST = 0.12

const pushedOut = (room: Room, body: Point, radius: number, overPits: boolean): boolean => {
  let touched = false
  for (const solid of room.solids) {
    if (areFurther(solid, body, body, radius) || (overPits && solid.kind === 'pit')) continue
    const closest = closestOn(solid, body)
    const gap = distance(closest, body)
    if (gap >= radius || gap === 0) continue
    body.x = closest.x + ((body.x - closest.x) / gap) * radius
    body.y = closest.y + ((body.y - closest.y) / gap) * radius
    touched = true
  }
  return touched
}

// Moves a body as far as walls let it, sliding along them. Tells whether something stood in the way.
export const slide = (room: Room, body: Point, radius: number, dx: number, dy: number, overPits = false): boolean => {
  const parts = Math.max(1, Math.ceil(Math.hypot(dx, dy) / LONGEST))
  let touched = false
  for (let i = 0; i < parts; i++) {
    const { x, y } = body
    body.x += dx / parts
    body.y += dy / parts
    for (let pass = 0; pass < 3 && pushedOut(room, body, radius, overPits); pass++) touched = true
    if (isGround(room, body, overPits)) continue
    body.x = x
    body.y = y
    return true
  }
  return touched
}
