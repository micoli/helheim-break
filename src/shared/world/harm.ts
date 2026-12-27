import { angleGap, angleTo } from '../geometry/angle.ts'
import { draw } from '../random.ts'
import { BOSSES, traitsOf } from './bosses.ts'
import { enter } from './condition.ts'
import { ALONE, TRIGGERS, type Trigger } from './elements.ts'
import { dropOf } from './hacksilver.ts'
import { layHazard } from './hazard.ts'
import { markAround, markEnemy } from './marking.ts'
import { type CommonKind, ENEMIES, HERO, moveOf, OPENED_SECONDS, RAGE, STAGGER_SECONDS } from './rules.ts'
import type { Enemy, Foe, Hero, HitSource, World } from './state.ts'
import { healedBy, statsOf } from './stats.ts'

const isTrigger = (source: HitSource): source is Trigger => TRIGGERS.some((trigger) => trigger === source)

const kill = (world: World, hero: Hero, { id, kind, isSummoned, marks, facing, x, y }: Enemy): void => {
  const isBleeding = marks.some(({ element }) => element === 'blood')
  world.enemies = world.enemies.filter((each) => each.id !== id)
  world.kills++
  if (!isSummoned) world.hacksilver += dropOf(kind, world.fight.floor)
  world.events.push({ type: 'enemy-died', id, kind, facing, x, y })
  if (!hero.isDown) hero.health = healedBy(hero, statsOf(hero).perKill + (isBleeding ? ALONE.blood.perKill : 0))
  if (kind !== 'boss') {
    const { dies } = ENEMIES[kind]
    if (!dies) return
    const { shape, warning, damage, leaves } = moveOf(dies)
    return layHazard(world, { x, y }, { shape, look: 'venom', fuse: warning, lasts: leaves, damage: damage * world.fight.damage, by: kind })
  }
  // Those it called leave with it.
  for (const other of world.enemies)
    world.events.push({ type: 'enemy-died', id: other.id, kind: other.kind, facing: other.facing, x: other.x, y: other.y })
  world.enemies = []
  world.shots = []
  world.hazards = []
}

const isGuarded = ({ kind, state, facing, x, y }: Enemy, hero: Hero, source: HitSource): boolean => {
  const guard = kind === 'boss' ? undefined : ENEMIES[kind].guard
  if (!guard || state !== 'moving' || (source !== 'attack' && source !== 'dash')) return false
  return Math.abs(angleGap(angleTo({ x, y }, hero), facing)) < guard.half
}

interface Strike {
  damage: number
  push: number
  // Nothing for a graze, which interrupts no one.
  weight: number
  strong: boolean
  // Only what the hero strikes may be critical and put elements.
  source: HitSource
}

export const hurtEnemy = (world: World, hero: Hero, enemy: Enemy, { damage, push, weight, strong, source }: Strike): void => {
  // Something set off by the same blow may have beaten it already.
  if (!world.enemies.includes(enemy)) return
  const { poise, pushed } = traitsOf(enemy)
  const stats = statsOf(hero)
  const critical = isTrigger(source) && draw(world.chance) < stats.critical
  const isCharged = enemy.marks.some(({ element }) => element === 'lightning')
  const guarded = isGuarded(enemy, hero, source)
  const dealt =
    damage *
    (guarded ? ENEMIES[enemy.kind as CommonKind].guard!.share : 1) *
    (critical ? stats.criticalDamage : 1) *
    (isCharged ? ALONE.lightning.taken : 1)
  enemy.health -= dealt
  world.events.push({ type: 'enemy-hit', id: enemy.id, damage: dealt, strong, critical, source, x: enemy.x, y: enemy.y })
  if (enemy.health <= 0) return kill(world, hero, enemy)
  if (guarded) {
    world.events.push({ type: 'blocked', id: enemy.id, x: enemy.x, y: enemy.y })
    if (!strong) return
    enemy.move = null
    enemy.stun = OPENED_SECONDS
    return enter(enemy, 'stunned')
  }
  const angle = angleTo(hero, enemy)
  const force = push * stats.push * pushed
  if (force) enemy.push = { x: Math.cos(angle) * force, y: Math.sin(angle) * force }
  if (enemy.boss && !enemy.enraged && enemy.health < enemy.maxHealth * RAGE.below) {
    enemy.enraged = true
    enemy.move = null
    enemy.aim = null
    enemy.next = [...BOSSES[enemy.boss].opening]
    enemy.cooldown = 0
    enter(enemy, 'raging')
    world.events.push({ type: 'enraged', id: enemy.id, x: enemy.x, y: enemy.y })
    return
  }
  if (isTrigger(source)) markEnemy(world, hero, enemy, source)
  // A blow does not free whoever is held for longer.
  if (weight < poise || (enemy.state === 'stunned' && enemy.stun - enemy.age > STAGGER_SECONDS)) return
  enemy.move = null
  enemy.stun = STAGGER_SECONDS
  enter(enemy, 'stunned')
}

// For each enemy hit by the special.
export const leech = (hero: Hero, count: number): void => {
  const stats = statsOf(hero)
  if (stats.leech && !hero.isDown) hero.health = healedBy(hero, count * stats.leech)
}

export const isUntouchable = ({ action, safe, isDown }: Hero): boolean => isDown || safe > 0 || action?.kind === 'dash'

// Tells whether it hurt, rather than being dodged or absorbed.
export const hurtHero = (world: World, index: number, damage: number, by: Foe): boolean => {
  const hero = world.heroes[index]!
  if (isUntouchable(hero) || world.phase !== 'fight') return false
  const { x, y } = hero
  if (hero.shield > 0) {
    hero.shield--
    hero.safe = HERO.graceSeconds
    world.events.push({ type: 'absorbed', hero: index, x, y })
    return false
  }
  const stats = statsOf(hero)
  const taken = damage * stats.taken
  hero.health = Math.max(0, hero.health - taken)
  hero.safe = HERO.graceSeconds
  world.events.push({ type: 'hero-hit', hero: index, damage: taken, x, y })
  markAround(world, hero)
  if (hero.health > 0) return true
  if (hero.revivesUsed < stats.revives) {
    hero.revivesUsed++
    hero.health = stats.maxHealth * 0.4
    hero.safe = 1.5
    world.events.push({ type: 'hero-revived', hero: index, x, y })
    return true
  }
  hero.isDown = true
  hero.slainBy = by
  hero.action = null
  hero.moving = false
  world.events.push({ type: 'hero-died', hero: index, x, y })
  return true
}
