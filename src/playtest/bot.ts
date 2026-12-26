import { angleTo } from '../shared/geometry/angle.ts'
import { distance, type Point } from '../shared/geometry/polygon.ts'
import { distanceToSegment } from '../shared/geometry/segment.ts'
import { between } from '../shared/random.ts'
import { isClear, isFree, type Room } from '../shared/room/compile.ts'
import { nextOnTheWay } from '../shared/room/grid.ts'
import { SHOT_LIFE, warningOf } from '../shared/world/enemy.ts'
import { IDLE, type Intent } from '../shared/world/intent.ts'
import { DASH, HERO, moveOf, SPECIAL, STEP } from '../shared/world/rules.ts'
import type { Enemy, Hero, Shot, World } from '../shared/world/state.ts'
import { isWithin, originOf } from '../shared/world/threat.ts'
import { statsOf } from '../shared/world/upgrades.ts'
import { type Blow, WEAPONS } from '../shared/world/weapons.ts'
import { stepWorld } from '../shared/world/world.ts'

// How long before a blow lands it is dodged: about the time a player keeps in hand.
const DODGE_SECONDS = 0.28
// Without a dash left, walking out takes longer.
const WALK_OUT_SECONDS = 0.6
const SHOT_SECONDS = 0.3
// A player only sees a warning after a while, now and then too late for the shortest ones, and later still when busy with others.
const REACTION_SECONDS = { least: 0.25, most: 0.6, busy: 0.15 }
const LOOK_AHEAD = 0.1
const SIDESTEP = 1.2

// Drawn from when the warning began, so that a warning once seen stays so.
const reactionTo = (world: World, { id, age }: Enemy): number => {
  const began = Math.round((world.time - age) / STEP)
  const others = world.enemies.filter((enemy) => enemy.state === 'warning' && enemy.age > age).length
  const { least, most, busy } = REACTION_SECONDS
  return between({ state: id * 7919 + began }, least, most) + others * busy
}

const isNoticed = (world: World, enemy: Enemy): boolean => enemy.state === 'warning' && enemy.age >= reactionTo(world, enemy)

const threatens = (world: World, enemy: Enemy, hero: Hero): boolean => {
  if (!enemy.move) return false
  const { shape, charge } = moveOf(enemy.move)
  if (enemy.state === 'striking') return !!charge && isWithin(enemy, shape, hero, hero.radius)
  if (!isNoticed(world, enemy)) return false
  const inHand = hero.dashes > 0 ? DODGE_SECONDS : WALK_OUT_SECONDS
  return warningOf(enemy) - enemy.age < inHand && isWithin(originOf(enemy), shape, hero, hero.radius + 0.1)
}

const isInTheWay = (shot: Shot, point: Point, radius: number): boolean => {
  if (SHOT_LIFE - shot.left < REACTION_SECONDS.least) return false
  const path = { a: shot, b: { x: shot.x + shot.vx * SHOT_SECONDS, y: shot.y + shot.vy * SHOT_SECONDS } }
  return distanceToSegment(path, point) < radius + 0.25
}

const isInDanger = (world: World, hero: Hero): boolean =>
  world.enemies.some((enemy) => threatens(world, enemy, hero)) || world.shots.some((shot) => isInTheWay(shot, hero, hero.radius))

// Out of every blow known to come if possible, and onto free ground.
const escape = (world: World, room: Room, hero: Hero, length: number, overPits: boolean): Point | null => {
  const known = world.enemies.filter((enemy) => enemy.move && (enemy.state === 'striking' || isNoticed(world, enemy)))
  let best: { x: number; y: number; score: number } | null = null
  for (let i = 0; i < 16; i++) {
    const angle = (i * Math.PI) / 8
    const [x, y] = [Math.cos(angle), Math.sin(angle)]
    const end = { x: hero.x + x * length, y: hero.y + y * length }
    if (!isFree(room, end, hero.radius) || !isClear(room, hero, end, 0.1, overPits)) continue
    const blows = known.filter((enemy) => isWithin(originOf(enemy), moveOf(enemy.move!).shape, end, hero.radius))
    const shots = world.shots.filter((shot) => isInTheWay(shot, end, hero.radius))
    const gap = Math.min(...world.enemies.map((enemy) => distance(enemy, end)), 6)
    const score = gap - (blows.length + shots.length) * 10
    if (!best || score > best.score) best = { x, y, score }
  }
  return best
}

// Whether a step would lead into a blow that is announced or landing.
const isForbidden = (world: World, hero: Hero, step: Point): boolean => {
  const ahead = { x: hero.x + step.x, y: hero.y + step.y }
  return world.enemies.some((enemy) => {
    if (!enemy.move || (enemy.state !== 'striking' && !isNoticed(world, enemy))) return false
    const { shape } = moveOf(enemy.move)
    const origin = originOf(enemy)
    return isWithin(origin, shape, ahead, hero.radius) && !isWithin(origin, shape, hero, hero.radius)
  })
}

const towards = (angle: number, length: number): Point => ({ x: Math.cos(angle) * length, y: Math.sin(angle) * length })

const nextBlow = ({ weapon, combo }: Hero): Blow => WEAPONS[weapon].blows[combo.left > 0 ? combo.next : 0]!

// Whether a blow started now lands before one that is announced has to be dodged.
const hasTimeFor = (world: World, hero: Hero, blow: Blow): boolean => {
  const lands = blow.lands / statsOf(hero).haste
  return !world.enemies.some(
    (enemy) =>
      enemy.move &&
      isNoticed(world, enemy) &&
      warningOf(enemy) - enemy.age < lands + DODGE_SECONDS &&
      isWithin(originOf(enemy), moveOf(enemy.move).shape, hero, hero.radius),
  )
}

// Fights as a careful beginner does: walks to the closest enemy, strikes, and dodges what is announced.
export const botIntent = (world: World, room: Room): Intent => {
  const hero = world.heroes[0]!
  if (isInDanger(world, hero)) {
    const dash = hero.dashes > 0 && hero.action?.kind !== 'dash'
    const move = escape(world, room, hero, dash ? DASH.seconds * DASH.speed : SIDESTEP, dash)
    if (move) return { ...IDLE, move, dash }
  }
  const [target] = [...world.enemies].sort((a, b) => distance(a, hero) - distance(b, hero))
  if (!target) return IDLE
  const gap = distance(target, hero) - target.radius
  const around = world.enemies.filter((enemy) => distance(enemy, hero) < SPECIAL.radius && enemy.state !== 'appearing').length
  const special = hero.specialRecharge <= 0 && (around > 1 || (around === 1 && target.health > 60))
  const blow = nextBlow(hero)
  // A blow also carries the hero forward.
  const lunge = towards(angleTo(hero, target), blow.lunge * blow.lands)
  const attack = gap < blow.reach - 0.1 && target.state !== 'appearing' && hasTimeFor(world, hero, blow) && !isForbidden(world, hero, lunge)
  const next = isClear(room, hero, target, HERO.radius) ? target : nextOnTheWay(room.grid, hero, target)
  const isWalking = next !== null && gap > blow.reach - 1
  const angle = next ? angleTo(hero, next) : 0
  if (isWalking && isForbidden(world, hero, towards(angle, HERO.speed * statsOf(hero).speed * LOOK_AHEAD))) return IDLE
  const move = isWalking ? towards(angle, 1) : IDLE.move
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
