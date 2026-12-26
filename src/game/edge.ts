import type { Point } from '../shared/geometry/polygon.ts'

// A place as the camera projects it, before the division by `w`, which is negative behind the camera.
export interface Projected extends Point {
  w: number
}
export interface Box {
  left: number
  top: number
  right: number
  bottom: number
}
export interface Edge {
  // All that is in view.
  screen: Box
  // What marks must stay in, clear of the notch.
  bounds: Box
  // What marks must stay out of: buttons and displays.
  zones: readonly Box[]
  // From the centre of a mark to its sides.
  margin: number
}
export interface Mark extends Point {
  // In radians, 0 towards the right of the screen and growing clockwise.
  angle: number
}

const TINY = 1e-6

const grow = ({ left, top, right, bottom }: Box, by: number): Box => ({
  left: left - by,
  top: top - by,
  right: right + by,
  bottom: bottom + by,
})

const holds = ({ left, top, right, bottom }: Box, { x, y }: Point): boolean => x >= left && x <= right && y >= top && y <= bottom

const clamp = (value: number, low: number, high: number): number => Math.max(low, Math.min(high, value))

// In pixels, still multiplied by `w`.
const inPixels = ({ x, y, w }: Projected, { left, top, right, bottom }: Box): Projected => ({
  x: left * w + ((w + x) / 2) * (right - left),
  y: top * w + ((w - y) / 2) * (bottom - top),
  w,
})

// How far along a ray a box begins and ends. It begins after it ends when the ray misses it.
const crossing = (from: Point, angle: number, { left, top, right, bottom }: Box): { begin: number; end: number } => {
  const [dx, dy] = [Math.cos(angle) || TINY, Math.sin(angle) || TINY]
  const [x1, x2] = [(left - from.x) / dx, (right - from.x) / dx]
  const [y1, y2] = [(top - from.y) / dy, (bottom - from.y) / dy]
  return { begin: Math.max(Math.min(x1, x2), Math.min(y1, y2)), end: Math.min(Math.max(x1, x2), Math.max(y1, y2)) }
}

// The nearest place out of the zones, for a hero standing under one.
const clearOf = (at: Point, zones: readonly Box[], inner: Box): Point => {
  const isFree = (point: Point) => holds(inner, point) && !zones.some((zone) => holds(grow(zone, -TINY), point))
  if (isFree(at)) return at
  const away = ({ x, y }: Point) => Math.hypot(x - at.x, y - at.y)
  const sides = zones.flatMap(({ left, top, right, bottom }) => [
    { x: left, y: at.y },
    { x: right, y: at.y },
    { x: at.x, y: top },
    { x: at.x, y: bottom },
  ])
  return sides.filter(isFree).sort((a, b) => away(a) - away(b))[0] ?? at
}

// Where to mark an enemy out of view: on the line from the hero to them, as far as nothing is in the way.
export const markOf = (hero: Projected, enemy: Projected, { screen, bounds, zones, margin }: Edge): Mark | null => {
  const target = inPixels(enemy, screen)
  if (target.w > 0 && holds(screen, { x: target.x / target.w, y: target.y / target.w })) return null

  const inner = grow(bounds, -margin)
  const blocked = zones.map((zone) => grow(zone, margin))
  const { x, y, w } = inPixels(hero, screen)
  const from = clearOf({ x: clamp(x / w, inner.left, inner.right), y: clamp(y / w, inner.top, inner.bottom) }, blocked, inner)
  // Multiplied by `w`, so that the direction stays right behind the camera.
  const angle = Math.atan2(target.y - from.y * target.w, target.x - from.x * target.w)

  const stops = blocked
    .map((zone) => crossing(from, angle, zone))
    .filter(({ begin, end }) => begin < end && end > TINY)
    .map(({ begin }) => begin)
  const reach = Math.max(0, Math.min(crossing(from, angle, inner).end, ...stops))
  return { x: from.x + Math.cos(angle) * reach, y: from.y + Math.sin(angle) * reach, angle }
}
