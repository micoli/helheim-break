import * as THREE from 'three'
import { distance, insidePolygon, type Point } from '../shared/geometry/polygon.ts'
import type { Segment } from '../shared/geometry/segment.ts'

const NEAR = 1e-3

// Joins the loose edges of an outline end to end into closed loops.
export const loopsOf = (segments: Segment[]): Point[][] => {
  const left = [...segments]
  const loops: Point[][] = []
  while (left.length) {
    const { a, b } = left.pop()!
    const loop = [a]
    let end = b
    while (distance(end, a) > NEAR) {
      loop.push(end)
      const next = left.findIndex((segment) => distance(segment.a, end) < NEAR || distance(segment.b, end) < NEAR)
      if (next < 0) break
      const [segment] = left.splice(next, 1)
      end = distance(segment!.a, end) < NEAR ? segment!.b : segment!.a
    }
    if (loop.length > 2) loops.push(loop)
  }
  return loops
}

// Drawn upside down, so that lying flat turns its face up.
const pathOf = (points: Point[]) => points.map(({ x, y }) => new THREE.Vector2(x, -y))

// The ground as one surface, with holes for its courtyards and its pits.
export const groundShapes = (outline: Segment[], pits: Point[][]): THREE.Shape[] => {
  const loops = loopsOf(outline)
  const depthOf = (loop: Point[]) => loops.filter((other) => other !== loop && insidePolygon(other, loop[0]!)).length
  const outer = loops.filter((loop) => depthOf(loop) % 2 === 0)
  const inner = [...loops.filter((loop) => depthOf(loop) % 2 === 1), ...pits]
  return outer.map((loop) => {
    const shape = new THREE.Shape(pathOf(loop))
    shape.holes = inner.filter((hole) => insidePolygon(loop, hole[0]!)).map((hole) => new THREE.Path(pathOf(hole)))
    return shape
  })
}
