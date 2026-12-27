import { angleGap, angleTo } from '../shared/geometry/angle.ts'
import { distance, type Point } from '../shared/geometry/polygon.ts'
import { distanceToSegment } from '../shared/geometry/segment.ts'
import { between } from '../shared/random.ts'
import { isClear, isFree, type Room } from '../shared/room/compile.ts'
import { nextOnTheWay } from '../shared/room/grid.ts'
import { flashEnd, specialOf } from '../shared/world/cast.ts'
import { isHittable } from '../shared/world/condition.ts'
import { SHOT_LIFE, warningOf } from '../shared/world/enemy.ts'
import { IDLE, type Intent } from '../shared/world/intent.ts'
import { DASH, HERO, moveOf, STEP } from '../shared/world/rules.ts'
import type { Enemy, Hazard, Hero, Shot, World } from '../shared/world/state.ts'
import { statsOf } from '../shared/world/stats.ts'
import { isWithin, originOf } from '../shared/world/threat.ts'
import { type Blow, WEAPONS } from '../shared/world/weapons.ts'
import { stepWorld } from '../shared/world/world.ts'

// How long before a blow lands it is dodged: about the time a player keeps in hand.
const DODGE_SECONDS = 0.28
// Without a dash left, walking out takes longer.
const WALK_OUT_SECONDS = 0.6
const SHOT_SECONDS = 0.3
// A player only sees a warning after a while, now and then too late for the shortest ones, and later still when busy with others.
const REACTION_SECONDS = { least: 0.25, most: 0.6, busy: 0.15 }
const HAZARD_SECONDS = 0.45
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

// What stays on the ground is seen at once, what comes down on it takes as long to see as a warning.
const isSeen = ({ age, fuse }: Hazard): boolean => age >= Math.min(fuse, HAZARD_SECONDS)

const covers = (hazard: Hazard, point: Point, radius: number): boolean => isSeen(hazard) && isWithin(hazard, hazard.shape, point, radius)

const isBurning = ({ fuse, age }: Hazard, { dashes }: Hero): boolean => fuse - age < (dashes > 0 ? DODGE_SECONDS : WALK_OUT_SECONDS)

const isInDanger = (world: World, hero: Hero): boolean =>
  world.enemies.some((enemy) => threatens(world, enemy, hero)) ||
  world.shots.some((shot) => isInTheWay(shot, hero, hero.radius)) ||
  world.hazards.some((hazard) => isBurning(hazard, hero) && covers(hazard, hero, hero.radius))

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
    const hazards = world.hazards.filter((hazard) => covers(hazard, end, hero.radius))
    const score = gap - (blows.length + shots.length + hazards.length) * 10
    if (!best || score > best.score) best = { x, y, score }
  }
  return best
}

// Whether a step would lead into a blow that is announced or landing.
const isForbidden = (world: World, hero: Hero, step: Point): boolean => {
  const ahead = { x: hero.x + step.x, y: hero.y + step.y }
  if (world.hazards.some((hazard) => covers(hazard, ahead, hero.radius) && !covers(hazard, hero, hero.radius))) return true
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

const STURDY = 60

const isWorth = (hit: Enemy[]): boolean => hit.length > 1 || (hit[0]?.health ?? 0) > STURDY

// Whether to use the special now, and where: against several enemies, or a sturdy one.
const specialIntent = (world: World, room: Room, hero: Hero, target: Enemy): Pick<Intent, 'special' | 'aim'> => {
  const special = specialOf(hero)
  const kept = { special: false, aim: null }
  if (hero.specialRecharge > 0) return kept
  if (special.kind === 'whirl' || special.kind === 'runes') {
    const around = world.enemies.filter((enemy) => distance(enemy, hero) < special.radius && enemy.state !== 'appearing')
    return { special: around.length > 1 || (around.length === 1 && target.health > STURDY), aim: null }
  }
  if (hero.action) return kept
  const seen = world.enemies.filter((enemy) => isHittable(enemy))
  if (special.kind === 'fan') {
    const angle = angleTo(hero, target)
    const inFan = seen.filter(
      (enemy) =>
        distance(enemy, hero) < special.range - 1 &&
        Math.abs(angleGap(angleTo(hero, enemy), angle)) < special.half &&
        isClear(room, hero, enemy, special.radius, true),
    )
    return isWorth(inFan) ? { special: true, aim: angle } : kept
  }
  for (const enemy of seen) {
    const angle = angleTo(hero, enemy)
    const hitUntil = (b: Point) => seen.filter((other) => distanceToSegment({ a: hero, b }, other) < special.radius + other.radius)
    const furthest = towards(angle, special.length)
    // Told first without the walls, which take longer to look at.
    if (!isWorth(hitUntil({ x: hero.x + furthest.x, y: hero.y + furthest.y }))) continue
    const end = flashEnd(room, hero, angle, special.length)
    if (isWorth(hitUntil(end)) && !isForbidden(world, hero, { x: end.x - hero.x, y: end.y - hero.y })) return { special: true, aim: angle }
  }
  return kept
}

// How much further than where arrows are at their best enemies are kept.
const MARGIN = -1

// Away from everyone, unless cornered.
const retreat = (world: World, room: Room, hero: Hero): Point | null => {
  const gapAt = (point: Point) => Math.min(...world.enemies.map((enemy) => distance(enemy, point) - enemy.radius))
  let best: { move: Point; gap: number } = { move: IDLE.move, gap: gapAt(hero) + 0.5 }
  for (let i = 0; i < 16; i++) {
    const move = towards((i * Math.PI) / 8, 1)
    const end = { x: hero.x + move.x * SIDESTEP, y: hero.y + move.y * SIDESTEP }
    const gap = gapAt(end)
    if (gap <= best.gap || isForbidden(world, hero, move)) continue
    if (isFree(room, end, hero.radius) && isClear(room, hero, end, hero.radius * 0.9)) best = { move, gap }
  }
  return best.move === IDLE.move ? null : best.move
}

// Shoots whoever is in sight, and steps back from those who come too close.
const shooterIntent = (world: World, room: Room, hero: Hero, target: Enemy): Intent => {
  const blow = nextBlow(hero)
  const special = specialIntent(world, room, hero, target)
  const gap = distance(target, hero) - target.radius
  const away = gap < (blow.arrow?.near?.within ?? 0) + MARGIN ? retreat(world, room, hero) : null
  if (away) return { ...IDLE, ...special, move: away }
  const inSight = world.enemies.some(
    (enemy) => isHittable(enemy) && distance(enemy, hero) < blow.reach - 0.5 && isClear(room, hero, enemy, blow.arrow!.radius, true),
  )
  if (inSight) return { ...IDLE, ...special, attack: hasTimeFor(world, hero, blow) }
  const next = isClear(room, hero, target, HERO.radius) ? target : nextOnTheWay(room.grid, hero, target)
  if (!next || gap < 1) return IDLE
  const angle = angleTo(hero, next)
  return isForbidden(world, hero, towards(angle, HERO.speed * LOOK_AHEAD)) ? IDLE : { ...IDLE, move: towards(angle, 1) }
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
  if (WEAPONS[hero.weapon].isRanged) return shooterIntent(world, room, hero, target)
  const blow = nextBlow(hero)
  // A blow also carries the hero forward.
  const lunge = towards(angleTo(hero, target), blow.lunge * blow.lands)
  const attack = gap < blow.reach - 0.1 && target.state !== 'appearing' && hasTimeFor(world, hero, blow) && !isForbidden(world, hero, lunge)
  const next = isClear(room, hero, target, HERO.radius) ? target : nextOnTheWay(room.grid, hero, target)
  const isWalking = next !== null && gap > blow.reach - 1
  const special = specialIntent(world, room, hero, target)
  const angle = next ? angleTo(hero, next) : 0
  if (isWalking && isForbidden(world, hero, towards(angle, HERO.speed * statsOf(hero).speed * LOOK_AHEAD))) return IDLE
  const move = isWalking ? towards(angle, 1) : IDLE.move
  return { ...IDLE, move, attack, ...special }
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
