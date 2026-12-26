import { angleGap, angleTo } from '../geometry/angle.ts'
import { distance, type Point } from '../geometry/polygon.ts'
import { draw, oneOf } from '../random.ts'
import { isClear, isFree, type Room } from '../room/compile.ts'
import { nextOnTheWay } from '../room/grid.ts'
import type { EnemyKind } from '../room/schema.ts'
import { enter, hurtHero } from './harm.ts'
import { slide } from './motion.ts'
import { APPEAR_SECONDS, ATTACKERS, ENEMIES, type MoveName, moveOf, RAGE, SHOOTER_RANGE, STEP, STUNNED_SECONDS } from './rules.ts'
import type { Enemy, Hero, World } from './state.ts'
import { isWithin } from './threat.ts'

const TURN = 9
// The share of a warning during which it still follows its target.
const TRACKING = 0.55
const SHOT_SECONDS = 4

export const createEnemy = (world: World, kind: EnemyKind, at: Point, facing: number): Enemy => ({
  id: world.nextId++,
  kind,
  x: at.x,
  y: at.y,
  facing,
  radius: ENEMIES[kind].radius,
  health: ENEMIES[kind].health * world.fight.health,
  maxHealth: ENEMIES[kind].health * world.fight.health,
  state: 'appearing',
  age: 0,
  stun: 0,
  move: null,
  cooldown: 0.3 + draw(world.chance) * 0.9,
  struck: [],
  push: { x: 0, y: 0 },
  moving: false,
  enraged: false,
})

const hasteOf = ({ enraged }: Enemy) => (enraged ? RAGE.haste : 1)

export const warningOf = (enemy: Enemy): number => (enemy.move ? moveOf(enemy.move).warning * hasteOf(enemy) : 0)

const turnTo = (enemy: Enemy, angle: number): void => {
  enemy.facing += Math.max(-TURN * STEP, Math.min(TURN * STEP, angleGap(angle, enemy.facing)))
}

const advance = (room: Room, enemy: Enemy, angle: number, share = 1): void => {
  const pace = ENEMIES[enemy.kind].speed * share * STEP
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
  const near: MoveName[] = enemy.enraged ? ['sweep', 'stomp', 'nova'] : ['sweep', 'sweep', 'stomp']
  const far: MoveName[] = enemy.enraged ? ['rush', 'volley', 'nova'] : ['rush', 'volley']
  const alone = world.enemies.length === 1
  const moves = enemy.enraged && alone && draw(world.chance) < 0.3 ? (['summon'] as const) : gap < 3.4 ? near : far
  prepare(world, enemy, oneOf(world.chance, moves))
}

const MINDS: Record<EnemyKind, typeof rush> = { rusher: rush, shooter: shoot, brute: loom, boss: reign }

const fire = (
  world: World,
  enemy: Enemy,
  { count, spread, speed }: { count: number; spread: number; speed: number },
  damage: number,
): void => {
  const isRound = spread >= Math.PI * 2
  for (let i = 0; i < count; i++) {
    const share = isRound ? i / count : count === 1 ? 0 : i / (count - 1) - 0.5
    const angle = enemy.facing + share * spread
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
    const from = { x: enemy.x + cos * enemy.radius, y: enemy.y + sin * enemy.radius }
    world.shots.push({ id: world.nextId++, ...from, vx: cos * speed, vy: sin * speed, damage, left: SHOT_SECONDS })
  }
}

const summon = (world: World, room: Room, enemy: Enemy, count: number): void => {
  const free = room.spawns.filter((spawn) => world.heroes.every((hero) => distance(hero, spawn) > 3) && isFree(room, spawn, 0.5))
  for (const spawn of free.slice(0, count)) world.enemies.push(createEnemy(world, 'rusher', spawn, angleTo(spawn, enemy)))
}

const strike = (world: World, room: Room, enemy: Enemy): void => {
  const move = moveOf(enemy.move!)
  enter(enemy, 'striking')
  world.events.push({ type: 'struck', id: enemy.id, move: enemy.move!, x: enemy.x, y: enemy.y })
  if (move.shots) fire(world, enemy, move.shots, move.damage * world.fight.damage)
  if (move.summons) summon(world, room, enemy, move.summons)
}

const hitHeroes = (world: World, enemy: Enemy, touches: (hero: Hero) => boolean): void => {
  const { damage } = moveOf(enemy.move!)
  world.heroes.forEach((hero, index) => {
    if (enemy.struck.includes(index) || hero.isDown || !touches(hero)) return
    enemy.struck.push(index)
    hurtHero(world, index, damage * world.fight.damage)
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
      enemy.stun = STUNNED_SECONDS
      enter(enemy, 'stunned')
      world.events.push({ type: 'crashed', id: enemy.id, x: enemy.x, y: enemy.y })
      return
    }
  } else if (!move.shots && !move.summons) hitHeroes(world, enemy, (hero) => isWithin(enemy, move.shape, hero, hero.radius * 0.6))
  if (enemy.age >= move.lasts) enter(enemy, 'recovering')
}

const rest = (enemy: Enemy): void => {
  const { recovery, cooldown } = moveOf(enemy.move!)
  if (enemy.age < recovery * hasteOf(enemy)) return
  enemy.cooldown = cooldown * hasteOf(enemy)
  enemy.move = null
  enter(enemy, 'moving')
}

export const nearestHero = (world: World, from: Point): Hero | null =>
  world.heroes.filter(({ isDown }) => !isDown).sort((a, b) => distance(a, from) - distance(b, from))[0] ?? null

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
      if (target && enemy.age < warningOf(enemy) * TRACKING) turnTo(enemy, angleTo(enemy, target))
      return enemy.age >= warningOf(enemy) ? strike(world, room, enemy) : undefined
    case 'striking':
      return goOn(world, room, enemy)
    case 'recovering':
      return rest(enemy)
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
