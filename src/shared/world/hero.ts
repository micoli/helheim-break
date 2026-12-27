import { angleGap, angleTo } from '../geometry/angle.ts'
import { distance, type Point } from '../geometry/polygon.ts'
import { distanceToSegment } from '../geometry/segment.ts'
import { isFree, type Room } from '../room/compile.ts'
import { assistedAim, rangedAim } from './aim.ts'
import { loose } from './arrows.ts'
import { landSpecial, specialAim, specialOf } from './cast.ts'
import { isHittable } from './condition.ts'
import { hurtEnemy } from './harm.ts'
import type { Intent } from './intent.ts'
import { slide } from './motion.ts'
import { CHILLED, DASH, HERO, STEP } from './rules.ts'
import type { Hero, HeroSheet, World } from './state.ts'
import { type Stats, statsOf } from './stats.ts'
import { isLastBlow, WEAPONS } from './weapons.ts'

const PUSH_DECAY = 6

export const createHero = (at: Point, sheet: HeroSheet): Hero => ({
  ...structuredClone(sheet),
  x: at.x,
  y: at.y,
  radius: HERO.radius,
  // Towards the far side of the room, where the doors are.
  facing: (-3 * Math.PI) / 4,
  action: null,
  asked: null,
  combo: { next: 0, left: 0 },
  dashes: statsOf(sheet).dashes,
  dashRecharge: 0,
  specialRecharge: 0,
  safe: 0,
  sinceDash: Infinity,
  moving: false,
  push: { x: 0, y: 0 },
  chilled: 0,
  isDown: false,
  slainBy: null,
})

const canDashOver = (room: Room, hero: Hero, angle: number): boolean => {
  const probe = { x: hero.x, y: hero.y }
  const steps = Math.ceil(DASH.seconds / STEP - 1e-6)
  const length = DASH.speed * STEP
  for (let i = 0; i < steps; i++) slide(room, probe, hero.radius, Math.cos(angle) * length, Math.sin(angle) * length, true)
  return isFree(room, probe, hero.radius * 0.9)
}

const startDash = (world: World, room: Room, hero: Hero, index: number, move: Point, stats: Stats): void => {
  const angle = Math.hypot(move.x, move.y) > 0.2 ? Math.atan2(move.y, move.x) : hero.facing
  if (hero.dashes === stats.dashes) hero.dashRecharge = DASH.recharge * stats.dashRecharge
  hero.dashes--
  hero.facing = angle
  hero.combo = { next: 0, left: 0 }
  hero.action = { kind: 'dash', age: 0, angle, overPits: canDashOver(room, hero, angle), struck: [] }
  world.events.push({ type: 'dash', hero: index, x: hero.x, y: hero.y })
}

const landBlow = (world: World, hero: Hero, index: number, blowIndex: number, riposte: boolean, stats: Stats): void => {
  const { weapon } = hero
  const { push, weight, half, arrow, ...blow } = WEAPONS[weapon].blows[blowIndex]!
  const strong = isLastBlow(weapon, blowIndex)
  const reach = blow.reach * stats.reach
  const damage = blow.damage * stats.damage * (strong ? stats.finisher : 1) * (riposte ? stats.riposte : 1)
  const { x, y, facing: angle } = hero
  world.events.push({ type: 'swing', hero: index, weapon, blow: blowIndex, angle, reach, half, x, y })
  if (arrow) return loose(world, { ...arrow, hero: index, angle, range: reach, damage, push, weight, strong, source: 'attack', struck: [] })
  for (const enemy of [...world.enemies]) {
    if (!isHittable(enemy)) continue
    const gap = distance(hero, enemy)
    if (gap > reach + enemy.radius) continue
    // Whoever is against the hero is hit whatever the angle.
    if (gap > hero.radius + enemy.radius + 0.1 && Math.abs(angleGap(angleTo(hero, enemy), angle)) > half) continue
    hurtEnemy(world, hero, enemy, { damage, push, weight, strong, source: 'attack' })
  }
}

// A blow never carries the hero through the enemy it is meant for.
const isBlocked = (world: World, hero: Hero): boolean =>
  world.enemies.some(
    (enemy) =>
      distance(hero, enemy) < hero.radius + enemy.radius + 0.15 && Math.abs(angleGap(angleTo(hero, enemy), hero.facing)) < Math.PI / 2,
  )

const attackAim = (world: World, room: Room, hero: Hero, intent: Intent, blowIndex: number, stats: Stats): number => {
  const { isRanged, blows } = WEAPONS[hero.weapon]
  const { arrow, reach } = blows[blowIndex]!
  if (!isRanged || !arrow) return assistedAim(world, hero, intent)
  return rangedAim(world, room, hero, intent, reach * stats.reach, arrow.radius)
}

const advanceAction = (world: World, room: Room, hero: Hero, index: number, intent: Intent, stats: Stats): void => {
  const { action } = hero
  if (!action) return
  action.age += STEP
  if (action.kind === 'dash') {
    const from = { x: hero.x, y: hero.y }
    const length = DASH.speed * STEP
    slide(room, hero, hero.radius, Math.cos(action.angle) * length, Math.sin(action.angle) * length, action.overPits)
    if (stats.dashDamage) {
      for (const enemy of [...world.enemies]) {
        if (!isHittable(enemy) || action.struck.includes(enemy.id)) continue
        if (distanceToSegment({ a: from, b: hero }, enemy) > DASH.reach + enemy.radius) continue
        action.struck.push(enemy.id)
        hurtEnemy(world, hero, enemy, { damage: DASH.damage * stats.dashDamage, push: 0, weight: 0, strong: false, source: 'dash' })
      }
    }
    hero.sinceDash = 0
    if (action.age >= DASH.seconds - 1e-6) hero.action = null
    return
  }
  if (action.kind === 'special') {
    const { lands, ends } = specialOf(hero)
    if (!action.landed && action.age >= lands) {
      action.landed = true
      landSpecial(world, room, hero, index, stats)
    }
    if (action.age >= ends) hero.action = null
    return
  }
  const { blows } = WEAPONS[hero.weapon]
  const blow = blows[action.blow]!
  const age = action.age * stats.haste
  if (!action.landed && !isBlocked(world, hero)) {
    const length = blow.lunge * STEP
    slide(room, hero, hero.radius, Math.cos(hero.facing) * length, Math.sin(hero.facing) * length)
  }
  if (!action.landed && age >= blow.lands) {
    action.landed = true
    // Whoever is aimed at has moved while the bow was drawn.
    if (WEAPONS[hero.weapon].isRanged) hero.facing = attackAim(world, room, hero, intent, action.blow, stats)
    landBlow(world, hero, index, action.blow, action.riposte, stats)
  }
  if (age < blow.ends) return
  hero.combo = { next: (action.blow + 1) % blows.length, left: HERO.comboSeconds }
  hero.action = null
}

const remember = (hero: Hero, { special, dash, attack }: Intent): void => {
  if (hero.asked) {
    hero.asked.left -= STEP
    if (hero.asked.left <= 0) hero.asked = null
  }
  const kind = dash ? 'dash' : special ? 'special' : attack && !hero.asked ? 'attack' : null
  if (kind) hero.asked = { kind, left: HERO.bufferSeconds }
}

const startAsked = (world: World, room: Room, hero: Hero, index: number, intent: Intent, stats: Stats): void => {
  const kind = hero.asked?.kind
  if (!kind) return
  if (kind === 'dash') {
    // A dash cuts any other action short.
    if (hero.action?.kind === 'dash' || hero.dashes < 1) return
    hero.asked = null
    return startDash(world, room, hero, index, intent.move, stats)
  }
  if (hero.action) return
  if (kind === 'special') {
    if (hero.specialRecharge > 0) return
    hero.asked = null
    hero.specialRecharge = specialOf(hero).recharge * stats.recharge
    hero.facing = specialAim(world, room, hero, intent)
    hero.action = { kind: 'special', age: 0, landed: false }
    return
  }
  hero.asked = null
  const blow = hero.combo.left > 0 ? hero.combo.next : 0
  hero.facing = attackAim(world, room, hero, intent, blow, stats)
  hero.action = { kind: 'attack', blow, age: 0, landed: false, riposte: hero.sinceDash < 0.6 }
}

const walk = (room: Room, hero: Hero, { move }: Intent, stats: Stats): void => {
  const length = Math.min(1, Math.hypot(move.x, move.y))
  hero.moving = !hero.action && length > 0.1
  if (!hero.moving) return
  const angle = Math.atan2(move.y, move.x)
  const pace = HERO.speed * stats.speed * (hero.chilled > 0 ? CHILLED : 1) * length * STEP
  hero.facing = angle
  slide(room, hero, hero.radius, Math.cos(angle) * pace, Math.sin(angle) * pace)
}

// Below zero, it draws them closer.
export const throwHero = (hero: Hero, angle: number, force: number): void => {
  if (force) hero.push = { x: Math.cos(angle) * force, y: Math.sin(angle) * force }
}

// Never into a pit, unlike a dash that goes over it.
const settle = (room: Room, hero: Hero): void => {
  const { push } = hero
  if (Math.hypot(push.x, push.y) < 0.2) return
  slide(room, hero, hero.radius, push.x * STEP, push.y * STEP)
  const left = Math.exp(-PUSH_DECAY * STEP)
  push.x *= left
  push.y *= left
}

const recharge = (hero: Hero, stats: Stats): void => {
  hero.safe = Math.max(0, hero.safe - STEP)
  hero.chilled = Math.max(0, hero.chilled - STEP)
  hero.specialRecharge = Math.max(0, hero.specialRecharge - STEP)
  hero.combo.left = Math.max(0, hero.combo.left - STEP)
  hero.sinceDash += STEP
  if (hero.dashes >= stats.dashes) return
  hero.dashRecharge -= STEP
  if (hero.dashRecharge > 0) return
  hero.dashes++
  hero.dashRecharge = DASH.recharge * stats.dashRecharge
}

export const stepHero = (world: World, room: Room, index: number, intent: Intent): void => {
  const hero = world.heroes[index]!
  if (hero.isDown) return
  const stats = statsOf(hero)
  recharge(hero, stats)
  remember(hero, intent)
  advanceAction(world, room, hero, index, intent, stats)
  startAsked(world, room, hero, index, intent, stats)
  walk(room, hero, intent, stats)
  if (hero.action?.kind !== 'dash') settle(room, hero)
}
