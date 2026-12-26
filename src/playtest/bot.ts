import { angleTo } from '../shared/geometry/angle.ts'
import { distance, type Point } from '../shared/geometry/polygon.ts'
import { distanceToSegment } from '../shared/geometry/segment.ts'
import { isClear, isFree, type Room } from '../shared/room/compile.ts'
import { nextOnTheWay } from '../shared/room/grid.ts'
import { warningOf } from '../shared/world/enemy.ts'
import { IDLE, type Intent } from '../shared/world/intent.ts'
import { DASH, HERO, moveOf, SPECIAL } from '../shared/world/rules.ts'
import type { Enemy, Hero, World } from '../shared/world/state.ts'
import { isWithin, originOf } from '../shared/world/threat.ts'
import { statsOf } from '../shared/world/upgrades.ts'
import { type Blow, WEAPONS } from '../shared/world/weapons.ts'
import { stepWorld } from '../shared/world/world.ts'

// How long before a blow lands it is dodged: about the time a player keeps in hand.
const DODGE_SECONDS = 0.28
const SHOT_SECONDS = 0.3
// A player only sees a warning after this long.
const REACTION_SECONDS = 0.25
const LOOK_AHEAD = 0.1

const isNoticed = ({ state, age }: Enemy): boolean => state === 'warning' && age >= REACTION_SECONDS

const threatens = (enemy: Enemy, hero: Hero): boolean => {
  if (!enemy.move) return false
  const { shape, charge } = moveOf(enemy.move)
  if (enemy.state === 'striking') return !!charge && isWithin(enemy, shape, hero, hero.radius)
  if (!isNoticed(enemy)) return false
  return warningOf(enemy) - enemy.age < DODGE_SECONDS && isWithin(originOf(enemy), shape, hero, hero.radius + 0.1)
}

const dangersOf = (world: World, hero: Hero): Point[] => {
  const shots = world.shots.filter(({ x, y, vx, vy }) => {
    const path = { a: { x, y }, b: { x: x + vx * SHOT_SECONDS, y: y + vy * SHOT_SECONDS } }
    return distanceToSegment(path, hero) < hero.radius + 0.25
  })
  return [...world.enemies.filter((enemy) => threatens(enemy, hero)), ...shots]
}

// Out of every warning if possible, and onto free ground.
const escape = (world: World, room: Room, hero: Hero): Point | null => {
  const length = DASH.seconds * DASH.speed
  let best: { x: number; y: number; score: number } | null = null
  for (let i = 0; i < 16; i++) {
    const angle = (i * Math.PI) / 8
    const [x, y] = [Math.cos(angle), Math.sin(angle)]
    const end = { x: hero.x + x * length, y: hero.y + y * length }
    if (!isFree(room, end, hero.radius) || !isClear(room, hero, end, 0.1, true)) continue
    const caught = world.enemies.filter(
      (enemy) => enemy.move && enemy.state !== 'recovering' && isWithin(originOf(enemy), moveOf(enemy.move).shape, end, hero.radius),
    )
    const gap = Math.min(...world.enemies.map((enemy) => distance(enemy, end)), 6)
    const score = gap - caught.length * 10
    if (!best || score > best.score) best = { x, y, score }
  }
  return best
}

// Whether walking on would lead into a blow that is announced or landing.
const isForbidden = (world: World, hero: Hero, move: Point): boolean => {
  const pace = HERO.speed * statsOf(hero).speed * LOOK_AHEAD
  const ahead = { x: hero.x + move.x * pace, y: hero.y + move.y * pace }
  return world.enemies.some((enemy) => {
    if (!enemy.move || (enemy.state !== 'striking' && !isNoticed(enemy))) return false
    const { shape } = moveOf(enemy.move)
    const origin = originOf(enemy)
    return isWithin(origin, shape, ahead, hero.radius) && !isWithin(origin, shape, hero, hero.radius)
  })
}

const nextBlow = ({ weapon, combo }: Hero): Blow => WEAPONS[weapon].blows[combo.left > 0 ? combo.next : 0]!

// Whether a blow started now lands before one that is announced has to be dodged.
const hasTimeFor = (world: World, hero: Hero, blow: Blow): boolean => {
  const lands = blow.lands / statsOf(hero).haste
  return !world.enemies.some(
    (enemy) =>
      enemy.move &&
      isNoticed(enemy) &&
      warningOf(enemy) - enemy.age < lands + DODGE_SECONDS &&
      isWithin(originOf(enemy), moveOf(enemy.move).shape, hero, hero.radius),
  )
}

// Fights as a careful beginner does: walks to the closest enemy, strikes, and dodges what is announced.
export const botIntent = (world: World, room: Room): Intent => {
  const hero = world.heroes[0]!
  const dangers = dangersOf(world, hero)
  if (dangers.length && hero.dashes > 0 && hero.action?.kind !== 'dash') {
    const move = escape(world, room, hero)
    if (move) return { ...IDLE, move, dash: true }
  }
  if (dangers.length) {
    const angle = angleTo(dangers[0]!, hero)
    return { ...IDLE, move: { x: Math.cos(angle), y: Math.sin(angle) } }
  }
  const [target] = [...world.enemies].sort((a, b) => distance(a, hero) - distance(b, hero))
  if (!target) return IDLE
  const gap = distance(target, hero) - target.radius
  const around = world.enemies.filter((enemy) => distance(enemy, hero) < SPECIAL.radius && enemy.state !== 'appearing').length
  const special = hero.specialRecharge <= 0 && (around > 1 || (around === 1 && target.health > 60))
  const blow = nextBlow(hero)
  const attack = gap < blow.reach - 0.1 && target.state !== 'appearing' && hasTimeFor(world, hero, blow)
  const next = isClear(room, hero, target, HERO.radius) ? target : nextOnTheWay(room.grid, hero, target)
  const angle = next ? angleTo(hero, next) : 0
  const move = next && gap > blow.reach - 1 ? { x: Math.cos(angle), y: Math.sin(angle) } : { x: 0, y: 0 }
  if (isForbidden(world, hero, move)) return IDLE
  return { ...IDLE, move, attack, special }
}

export interface Outcome {
  won: boolean
  seconds: number
  health: number
}

export const playRoom = (world: World, room: Room, longest = 240): Outcome => {
  while (world.phase === 'fight' && world.time < longest) stepWorld(world, room, [botIntent(world, room)])
  return { won: world.phase === 'cleared', seconds: Math.round(world.time), health: Math.round(world.heroes[0]!.health) }
}
