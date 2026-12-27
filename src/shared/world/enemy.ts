import { angleGap, angleTo } from '../geometry/angle.ts'
import { distance, type Point } from '../geometry/polygon.ts'
import { draw, oneOf } from '../random.ts'
import { isClear, isFree, type Room } from '../room/compile.ts'
import { nextOnTheWay } from '../room/grid.ts'
import type { EnemyKind } from '../room/schema.ts'
import { BOSSES, foeOf, speedOf, temperOf, traitsOf } from './bosses.ts'
import { enter } from './condition.ts'
import { hurtHero } from './harm.ts'
import { slide } from './motion.ts'
import { APPEAR_SECONDS, ATTACKERS, type MoveName, moveOf, RAGE, SHOOTER_RANGE, STEP, STUNNED_SECONDS, TRACKING } from './rules.ts'
import type { Enemy, Hero, World } from './state.ts'
import { isWithin } from './threat.ts'

const TURN = 9
const CHAIN_PAUSE = 0.2
export const SHOT_LIFE = 4
const LANDING_STEP = 0.1

export const createEnemy = (world: World, kind: EnemyKind, at: Point, facing: number, isSummoned = false): Enemy => {
  const boss = kind === 'boss' ? world.fight.boss : null
  const { radius, health } = traitsOf({ kind, boss })
  return {
    id: world.nextId++,
    kind,
    boss,
    isSummoned,
    x: at.x,
    y: at.y,
    facing,
    radius,
    health: health * world.fight.health,
    maxHealth: health * world.fight.health,
    state: 'appearing',
    age: 0,
    stun: 0,
    move: null,
    next: [],
    aim: null,
    cooldown: 0.3 + draw(world.chance) * 0.9,
    struck: [],
    push: { x: 0, y: 0 },
    moving: false,
    pace: 1,
    marks: [],
    spent: 0,
    enraged: false,
  }
}

const hasteOf = ({ enraged }: Enemy) => (enraged ? RAGE.haste : 1)

export const warningOf = (enemy: Enemy): number => (enemy.move ? moveOf(enemy.move).warning * hasteOf(enemy) : 0)

const turnTo = (enemy: Enemy, angle: number): void => {
  enemy.facing += Math.max(-TURN * STEP, Math.min(TURN * STEP, angleGap(angle, enemy.facing)))
}

const advance = (room: Room, enemy: Enemy, angle: number, share = 1): void => {
  const pace = speedOf(enemy) * enemy.pace * share * STEP
  enemy.moving = true
  slide(room, enemy, enemy.radius, Math.cos(angle) * pace, Math.sin(angle) * pace)
}

const approach = (room: Room, enemy: Enemy, target: Point): void => {
  const next = isClear(room, enemy, target, enemy.radius) ? target : nextOnTheWay(room.grid, enemy, target)
  if (!next) return
  const angle = angleTo(enemy, next)
  turnTo(enemy, angle)
  advance(room, enemy, angle)
}

const prepare = (world: World, enemy: Enemy, move: MoveName): void => {
  enemy.move = move
  enemy.struck = []
  enter(enemy, 'warning')
  world.events.push({ type: 'warning', id: enemy.id, move, x: enemy.x, y: enemy.y })
}

const rush = (world: World, room: Room, enemy: Enemy, target: Hero): void => {
  const gap = distance(enemy, target)
  const others = world.enemies.filter(({ kind, state }) => kind === 'rusher' && state === 'warning').length
  if (gap < 1.45 && enemy.cooldown <= 0 && others < ATTACKERS) return prepare(world, enemy, 'slash')
  if (gap > 2.4 || (enemy.cooldown <= 0 && others < ATTACKERS && gap > 1.1)) return approach(room, enemy, target)
  // Circles around until its turn comes.
  const angle = angleTo(enemy, target)
  turnTo(enemy, angle)
  advance(room, enemy, angle + (enemy.id % 2 ? 1 : -1) * (gap < 1.8 ? 2 : 1.5), 0.5)
}

const shoot = (world: World, room: Room, enemy: Enemy, target: Hero): void => {
  const gap = distance(enemy, target)
  const sees = isClear(room, enemy, target, 0.2, true)
  if (sees && enemy.cooldown <= 0 && gap < SHOOTER_RANGE.far + 1) return prepare(world, enemy, 'shot')
  if (!sees || gap > SHOOTER_RANGE.far) return approach(room, enemy, target)
  const angle = angleTo(enemy, target)
  turnTo(enemy, angle)
  if (gap < SHOOTER_RANGE.near) return advance(room, enemy, angle + Math.PI)
  advance(room, enemy, angle + (enemy.id % 2 ? 1 : -1) * (Math.PI / 2), 0.35)
}

const loom = (world: World, room: Room, enemy: Enemy, target: Hero): void => {
  if (enemy.cooldown <= 0 && distance(enemy, target) < 7 && isClear(room, enemy, target, enemy.radius))
    return prepare(world, enemy, 'charge')
  if (distance(enemy, target) > 1.6) approach(room, enemy, target)
  else turnTo(enemy, angleTo(enemy, target))
}

const reign = (world: World, room: Room, enemy: Enemy, target: Hero): void => {
  const gap = distance(enemy, target)
  if (enemy.cooldown > 0) {
    if (gap > 2.2) approach(room, enemy, target)
    else turnTo(enemy, angleTo(enemy, target))
    return
  }
  if (!enemy.next.length) {
    const { near, far } = temperOf(enemy)
    const isAlone = world.enemies.length === 1
    const chains = (gap < BOSSES[enemy.boss!].reach ? near : far).filter((chain) => isAlone || !chain.some((move) => moveOf(move).summons))
    enemy.next = [...oneOf(world.chance, chains)]
  }
  prepare(world, enemy, enemy.next.shift()!)
}

const MINDS: Record<EnemyKind, typeof rush> = { rusher: rush, shooter: shoot, brute: loom, boss: reign }

const fire = (world: World, enemy: Enemy, speed: number, damage: number): void => {
  const [cos, sin] = [Math.cos(enemy.facing), Math.sin(enemy.facing)]
  const from = { x: enemy.x + cos * enemy.radius, y: enemy.y + sin * enemy.radius }
  world.shots.push({ id: world.nextId++, ...from, vx: cos * speed, vy: sin * speed, damage, left: SHOT_LIFE, by: foeOf(enemy) })
}

const summon = (world: World, room: Room, enemy: Enemy, count: number): void => {
  const free = room.spawns.filter((spawn) => world.heroes.every((hero) => distance(hero, spawn) > 3) && isFree(room, spawn, 0.5))
  for (const spawn of free.slice(0, count)) world.enemies.push(createEnemy(world, 'rusher', spawn, angleTo(spawn, enemy), true))
}

const strike = (world: World, room: Room, enemy: Enemy): void => {
  const move = moveOf(enemy.move!)
  enemy.aim = null
  enter(enemy, 'striking')
  world.events.push({ type: 'struck', id: enemy.id, move: enemy.move!, x: enemy.x, y: enemy.y })
  if (move.shotSpeed) fire(world, enemy, move.shotSpeed, move.damage * world.fight.damage)
  if (move.summons) summon(world, room, enemy, move.summons)
}

const hitHeroes = (world: World, enemy: Enemy, touches: (hero: Hero) => boolean): void => {
  const { damage } = moveOf(enemy.move!)
  world.heroes.forEach((hero, index) => {
    if (enemy.struck.includes(index) || hero.isDown || !touches(hero)) return
    enemy.struck.push(index)
    hurtHero(world, index, damage * world.fight.damage, foeOf(enemy))
  })
}

const goOn = (world: World, room: Room, enemy: Enemy): void => {
  const move = moveOf(enemy.move!)
  if (move.charge) {
    const pace = move.charge * STEP
    const from = { x: enemy.x, y: enemy.y }
    enemy.moving = true
    slide(room, enemy, enemy.radius, Math.cos(enemy.facing) * pace, Math.sin(enemy.facing) * pace)
    hitHeroes(world, enemy, (hero) => distance(hero, enemy) < hero.radius + enemy.radius + 0.1)
    // Stopped by a wall, rather than sliding along one.
    if (distance(from, enemy) < pace * 0.6) {
      enemy.move = null
      enemy.next = []
      enemy.stun = STUNNED_SECONDS
      enter(enemy, 'stunned')
      world.events.push({ type: 'crashed', id: enemy.id, x: enemy.x, y: enemy.y })
      return
    }
  } else if (!move.shotSpeed) hitHeroes(world, enemy, (hero) => isWithin(enemy, move.shape, hero, hero.radius * 0.6))
  if (enemy.age >= move.lasts) enter(enemy, 'recovering')
}

const rest = (world: World, enemy: Enemy): void => {
  if (enemy.next.length) return enemy.age >= CHAIN_PAUSE ? prepare(world, enemy, enemy.next.shift()!) : undefined
  const { recovery, cooldown } = moveOf(enemy.move!)
  if (enemy.age < recovery * hasteOf(enemy)) return
  enemy.cooldown = cooldown * hasteOf(enemy)
  enemy.move = null
  enter(enemy, 'moving')
}

export const nearestHero = (world: World, from: Point): Hero | null =>
  world.heroes.filter(({ isDown }) => !isDown).sort((a, b) => distance(a, from) - distance(b, from))[0] ?? null

// The furthest place on the way to the target where it can stand, so that nothing is in its way.
const landingOf = (room: Room, enemy: Enemy, target: Point, furthest: number): Point => {
  const angle = angleTo(enemy, target)
  const wanted = Math.min(furthest, distance(enemy, target))
  let landing: Point = { x: enemy.x, y: enemy.y }
  for (let gap = LANDING_STEP; gap <= wanted; gap += LANDING_STEP) {
    const next = { x: enemy.x + Math.cos(angle) * gap, y: enemy.y + Math.sin(angle) * gap }
    if (!isFree(room, next, enemy.radius)) break
    landing = next
  }
  return landing
}

// Gets there right when the warning ends.
const fly = (enemy: Enemy, { x, y }: Point): void => {
  const share = Math.min(1, STEP / Math.max(STEP, warningOf(enemy) - enemy.age + STEP))
  enemy.x += (x - enemy.x) * share
  enemy.y += (y - enemy.y) * share
}

const announce = (world: World, room: Room, enemy: Enemy, target: Hero | null): void => {
  const { leap } = moveOf(enemy.move!)
  const isTracking = enemy.age < warningOf(enemy) * TRACKING
  if (target && isTracking) {
    turnTo(enemy, angleTo(enemy, target))
    if (leap) enemy.aim = landingOf(room, enemy, target, leap)
  }
  if (enemy.aim && !isTracking) fly(enemy, enemy.aim)
  if (enemy.age >= warningOf(enemy)) strike(world, room, enemy)
}

const act = (world: World, room: Room, enemy: Enemy): void => {
  const target = nearestHero(world, enemy)
  switch (enemy.state) {
    case 'appearing':
      return enemy.age >= APPEAR_SECONDS ? enter(enemy, 'moving') : undefined
    case 'raging':
      return enemy.age >= RAGE.seconds ? enter(enemy, 'moving') : undefined
    case 'stunned':
      return enemy.age >= enemy.stun ? enter(enemy, 'moving') : undefined
    case 'warning':
      return announce(world, room, enemy, target)
    case 'striking':
      return goOn(world, room, enemy)
    case 'recovering':
      return rest(world, enemy)
    case 'moving':
      enemy.cooldown -= STEP
      if (target) MINDS[enemy.kind](world, room, enemy, target)
  }
}

const settle = (room: Room, enemy: Enemy): void => {
  const { push } = enemy
  if (Math.hypot(push.x, push.y) < 0.05) return
  slide(room, enemy, enemy.radius, push.x * STEP, push.y * STEP)
  const left = Math.exp(-9 * STEP)
  push.x *= left
  push.y *= left
}

const keepApart = (world: World, room: Room): void => {
  const { enemies } = world
  enemies.forEach((a, i) => {
    for (const b of enemies.slice(i + 1)) {
      const gap = distance(a, b)
      const overlap = a.radius + b.radius + 0.1 - gap
      if (overlap <= 0) continue
      const angle = gap > 1e-3 ? angleTo(a, b) : a.id
      const [x, y] = [(Math.cos(angle) * overlap) / 4, (Math.sin(angle) * overlap) / 4]
      if (a.kind !== 'boss') slide(room, a, a.radius, -x, -y)
      if (b.kind !== 'boss') slide(room, b, b.radius, x, y)
    }
  })
}

export const stepEnemies = (world: World, room: Room): void => {
  for (const enemy of [...world.enemies]) {
    enemy.age += STEP
    enemy.moving = false
    act(world, room, enemy)
    settle(room, enemy)
  }
  keepApart(world, room)
}
