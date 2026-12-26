import { angleGap, angleTo } from '../geometry/angle.ts'
import { distance, type Point } from '../geometry/polygon.ts'
import { distanceToSegment } from '../geometry/segment.ts'
import type { Shape } from './rules.ts'
import type { Body, Enemy } from './state.ts'

// Where the shape of its move lies: around the enemy, or where its leap comes down.
export const originOf = ({ x, y, radius, facing, aim }: Enemy): Body => ({ x, y, ...aim, radius, facing })

// Whether a body stands where a move lands. The same shape is drawn on the ground.
export const isWithin = (from: Body, shape: Shape, point: Point, radius: number): boolean => {
  const gap = distance(from, point)
  if (shape.kind === 'circle') return gap <= shape.radius + radius
  if (shape.kind === 'ring') return gap <= shape.outer + radius && gap >= shape.inner - radius
  if (shape.kind === 'arc') {
    if (gap > shape.reach + radius) return false
    return gap < from.radius + radius || Math.abs(angleGap(angleTo(from, point), from.facing)) <= shape.half
  }
  const end = { x: from.x + Math.cos(from.facing) * shape.length, y: from.y + Math.sin(from.facing) * shape.length }
  return distanceToSegment({ a: from, b: end }, point) <= shape.width / 2 + radius
}
