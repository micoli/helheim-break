import { angleGap, angleTo } from '../geometry/angle.ts'
import { distance, type Point } from '../geometry/polygon.ts'
import { distanceToSegment } from '../geometry/segment.ts'
import { isFree, type Room } from '../room/compile.ts'
import { hurtEnemy } from './harm.ts'
import type { Intent } from './intent.ts'
import { slide } from './motion.ts'
import { AIM, DASH, HERO, SPECIAL, STEP } from './rules.ts'
import type { Enemy, Hero, HeroSheet, World } from './state.ts'
import { type Stats, statsOf, type UpgradeId } from './upgrades.ts'
import { isLastBlow, WEAPONS } from './weapons.ts'

export const createHero = (at: Point, { health, attributes, weapon }: HeroSheet, upgrades: UpgradeId[] = [], revivesUsed = 0): Hero => ({
  x: at.x,
  y: at.y,
  radius: HERO.radius,
  // Towards the far side of the room, where the doors are.
  facing: (-3 * Math.PI) / 4,
  health,
  attributes: { ...attributes },
  weapon,
  upgrades: [...upgrades],
  revivesUsed,
  action: null,
  asked: null,
  combo: { next: 0, left: 0 },
  dashes: statsOf({ attributes, weapon, upgrades }).dashes,
  dashRecharge: 0,
  specialRecharge: 0,
  safe: 0,
  sinceDash: Infinity,
  moving: false,
  isDown: false,
  slainBy: null,
})

const isHittable = ({ state }: Enemy) => state !== 'appearing' && state !== 'raging'

// The enemy most in front, else the closest one around when no direction is given.
const assistedAim = (world: World, hero: Hero, { move, aim }: Intent): number => {
  if (aim !== null) return aim
  const isSteered = Math.hypot(move.x, move.y) > 0.2
  const wanted = isSteered ? Math.atan2(move.y, move.x) : hero.facing
  let best: { angle: number; score: number } | null = null
  for (const enemy of world.enemies) {
    if (!isHittable(enemy)) continue
    const gap = distance(hero, enemy) - enemy.radius
    const angle = angleTo(hero, enemy)
    const off = Math.abs(angleGap(angle, wanted))
    const isInFront = gap < AIM.reach && off < AIM.half
    if (!isInFront && (isSteered || gap > AIM.nearby)) continue
    const score = gap + off * 1.5
    if (!best || score < best.score) best = { angle, score }
  }
  return best?.angle ?? wanted
}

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
  const { push, weight, half, ...blow } = WEAPONS[weapon].blows[blowIndex]!
  const strong = isLastBlow(weapon, blowIndex)
  const reach = blow.reach * stats.reach
  const damage = blow.damage * stats.damage * (strong ? stats.finisher : 1) * (riposte ? stats.riposte : 1)
  const { x, y, facing: angle } = hero
  world.events.push({ type: 'swing', hero: index, weapon, blow: blowIndex, angle, reach, half, x, y })
  for (const enemy of [...world.enemies]) {
    if (!isHittable(enemy)) continue
    const gap = distance(hero, enemy)
    if (gap > reach + enemy.radius) continue
    // Whoever is against the hero is hit whatever the angle.
    if (gap > hero.radius + enemy.radius + 0.1 && Math.abs(angleGap(angleTo(hero, enemy), angle)) > half) continue
    hurtEnemy(world, hero, enemy, { damage, push, weight, strong })
  }
}

const landSpecial = (world: World, hero: Hero, index: number, stats: Stats): void => {
  const radius = SPECIAL.radius * stats.radius
  world.events.push({ type: 'special', hero: index, radius, x: hero.x, y: hero.y })
  const hit = world.enemies.filter((enemy) => isHittable(enemy) && distance(hero, enemy) <= radius + enemy.radius)
  const { push, weight } = SPECIAL
  for (const enemy of hit) hurtEnemy(world, hero, enemy, { damage: SPECIAL.damage * stats.special, push, weight, strong: true })
  world.shots = world.shots.filter((shot) => distance(hero, shot) > radius)
  hero.health = Math.min(stats.maxHealth, hero.health + hit.length * stats.leech)
}

// A blow never carries the hero through the enemy it is meant for.
const isBlocked = (world: World, hero: Hero): boolean =>
  world.enemies.some(
    (enemy) =>
      distance(hero, enemy) < hero.radius + enemy.radius + 0.15 && Math.abs(angleGap(angleTo(hero, enemy), hero.facing)) < Math.PI / 2,
  )

const advanceAction = (world: World, room: Room, hero: Hero, index: number, stats: Stats): void => {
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
        hurtEnemy(world, hero, enemy, { damage: DASH.damage * stats.dashDamage, push: 0, weight: 0, strong: false })
      }
    }
    hero.sinceDash = 0
    if (action.age >= DASH.seconds - 1e-6) hero.action = null
    return
  }
  if (action.kind === 'special') {
    if (!action.landed && action.age >= SPECIAL.lands) {
      action.landed = true
      landSpecial(world, hero, index, stats)
    }
    if (action.age >= SPECIAL.ends) hero.action = null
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
    hero.specialRecharge = SPECIAL.recharge * stats.recharge
    hero.action = { kind: 'special', age: 0, landed: false }
    return
  }
  hero.asked = null
  hero.facing = assistedAim(world, hero, intent)
  hero.action = { kind: 'attack', blow: hero.combo.left > 0 ? hero.combo.next : 0, age: 0, landed: false, riposte: hero.sinceDash < 0.6 }
}

const walk = (room: Room, hero: Hero, { move }: Intent, stats: Stats): void => {
  const length = Math.min(1, Math.hypot(move.x, move.y))
  hero.moving = !hero.action && length > 0.1
  if (!hero.moving) return
  const angle = Math.atan2(move.y, move.x)
  const pace = HERO.speed * stats.speed * length * STEP
  hero.facing = angle
  slide(room, hero, hero.radius, Math.cos(angle) * pace, Math.sin(angle) * pace)
}

const recharge = (hero: Hero, stats: Stats): void => {
  hero.safe = Math.max(0, hero.safe - STEP)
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
  advanceAction(world, room, hero, index, stats)
  startAsked(world, room, hero, index, intent, stats)
  walk(room, hero, intent, stats)
}
