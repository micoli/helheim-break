import { angleTo } from '../geometry/angle.ts'
import { draw } from '../random.ts'
import { BOSSES, traitsOf } from './bosses.ts'
import { enter } from './condition.ts'
import { ALONE, TRIGGERS, type Trigger } from './elements.ts'
import { dropOf } from './hacksilver.ts'
import { markAround, markEnemy } from './marking.ts'
import { HERO, RAGE, STAGGER_SECONDS } from './rules.ts'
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
  // Those it called leave with it.
  if (kind !== 'boss') return
  for (const other of world.enemies)
    world.events.push({ type: 'enemy-died', id: other.id, kind: other.kind, facing: other.facing, x: other.x, y: other.y })
  world.enemies = []
  world.shots = []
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
  const dealt = damage * (critical ? stats.criticalDamage : 1) * (isCharged ? ALONE.lightning.taken : 1)
  enemy.health -= dealt
  world.events.push({ type: 'enemy-hit', id: enemy.id, damage: dealt, strong, critical, source, x: enemy.x, y: enemy.y })
  if (enemy.health <= 0) return kill(world, hero, enemy)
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

export const isUntouchable = ({ action, safe, isDown }: Hero): boolean => isDown || safe > 0 || action?.kind === 'dash'

export const hurtHero = (world: World, index: number, damage: number, by: Foe): void => {
  const hero = world.heroes[index]!
  if (isUntouchable(hero) || world.phase !== 'fight') return
  const { x, y } = hero
  if (hero.shield > 0) {
    hero.shield--
    hero.safe = HERO.graceSeconds
    world.events.push({ type: 'absorbed', hero: index, x, y })
    return
  }
  const stats = statsOf(hero)
  const taken = damage * stats.taken
  hero.health = Math.max(0, hero.health - taken)
  hero.safe = HERO.graceSeconds
  world.events.push({ type: 'hero-hit', hero: index, damage: taken, x, y })
  markAround(world, hero)
  if (hero.health > 0) return
  if (hero.revivesUsed < stats.revives) {
    hero.revivesUsed++
    hero.health = stats.maxHealth * 0.4
    hero.safe = 1.5
    world.events.push({ type: 'hero-revived', hero: index, x, y })
    return
  }
  hero.isDown = true
  hero.slainBy = by
  hero.action = null
  hero.moving = false
  world.events.push({ type: 'hero-died', hero: index, x, y })
}
