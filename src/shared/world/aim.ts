import { angleGap, angleTo } from '../geometry/angle.ts'
import { distance, type Point } from '../geometry/polygon.ts'
import { isClear, type Room } from '../room/compile.ts'
import { isHittable } from './condition.ts'
import type { Intent } from './intent.ts'
import { AIM } from './rules.ts'
import type { Enemy, Hero, World } from './state.ts'

const steeredBy = ({ x, y }: Point): number | null => (Math.hypot(x, y) > 0.2 ? Math.atan2(y, x) : null)

const best = (world: World, hero: Hero, wanted: number, accepts: (enemy: Enemy, gap: number, off: number) => boolean): number => {
  let found: { angle: number; score: number } | null = null
  for (const enemy of world.enemies) {
    if (!isHittable(enemy)) continue
    const gap = distance(hero, enemy) - enemy.radius
    const angle = angleTo(hero, enemy)
    const off = Math.abs(angleGap(angle, wanted))
    if (!accepts(enemy, gap, off)) continue
    const score = gap + off * 1.5
    if (!found || score < found.score) found = { angle, score }
  }
  return found?.angle ?? wanted
}

// The enemy most in front, else the closest one around when no direction is given.
export const assistedAim = (world: World, hero: Hero, { move, aim }: Intent): number => {
  if (aim !== null) return aim
  const steered = steeredBy(move)
  return best(world, hero, steered ?? hero.facing, (_, gap, off) => {
    const isInFront = gap < AIM.reach && off < AIM.half
    return isInFront || (steered === null && gap <= AIM.nearby)
  })
}

// Any enemy in sight, even behind a hero who steps back: the stick only says which one is preferred.
export const rangedAim = (world: World, room: Room, hero: Hero, { move, aim }: Intent, range: number, radius: number): number =>
  aim ??
  best(world, hero, steeredBy(move) ?? hero.facing, (enemy, gap) => gap < range && isClear(room, hero, enemy, Math.min(radius, 0.2), true))

// Exactly where the player says, so that it may also serve to get away.
export const straightAim = (world: World, hero: Hero, intent: Intent): number =>
  intent.aim ?? steeredBy(intent.move) ?? assistedAim(world, hero, intent)
