import { distance } from '../geometry/polygon.ts'
import { enter, isHittable } from './condition.ts'
import { ALONE, type Combination, combinationOf, MARK } from './elements.ts'
import { hurtEnemy } from './harm.ts'
import { putMark } from './marking.ts'
import { STEP } from './rules.ts'
import type { Enemy, Mark, World } from './state.ts'
import { healedBy, statsOf } from './stats.ts'

const near = (world: World, from: Enemy, reach: number): Enemy[] =>
  world.enemies
    .filter((enemy) => enemy !== from && isHittable(enemy) && distance(enemy, from) <= reach + enemy.radius)
    .sort((a, b) => distance(a, from) - distance(b, from))

const release = (world: World, index: number, enemy: Enemy, combination: Combination): void => {
  const hero = world.heroes[index]!
  const stats = statsOf(hero)
  const hurt = (target: Enemy, damage: number) =>
    hurtEnemy(world, hero, target, { damage: damage * stats.damage, push: 0, weight: 0, strong: true, source: 'combination' })
  const { damage } = combination
  switch (combination.kind) {
    case 'thermal':
      return hurt(enemy, damage)
    case 'shatter':
      for (const each of [enemy, ...near(world, enemy, combination.radius)]) hurt(each, damage)
      return
    case 'wildfire':
      for (const each of near(world, enemy, combination.reach).slice(0, combination.leaps)) {
        world.events.push({ type: 'leapt', x: enemy.x, y: enemy.y, to: { x: each.x, y: each.y } })
        hurt(each, damage)
        putMark(world, index, each, 'fire')
      }
      return hurt(enemy, damage)
    case 'boil':
      return hurt(enemy, damage + Math.min(combination.most, enemy.maxHealth * combination.share))
    case 'hold':
      if (enemy.boss) return hurt(enemy, combination.bossDamage)
      Object.assign(enemy, { move: null, aim: null, next: [], stun: combination.seconds })
      enter(enemy, 'stunned')
      return hurt(enemy, damage)
    case 'drain':
      hero.health = healedBy(hero, combination.heal)
      return hurt(enemy, damage)
  }
}

const combine = (world: World, enemy: Enemy): void => {
  const [first, second] = enemy.marks as [Mark, Mark]
  const combination = combinationOf(first.element, second.element)
  enemy.marks = []
  enemy.spent = MARK.spent
  world.events.push({ type: 'combined', id: enemy.id, kind: combination.kind, x: enemy.x, y: enemy.y })
  release(world, second.hero, enemy, combination)
}

const burn = (world: World, enemy: Enemy, mark: Mark): void => {
  mark.untilNext -= STEP
  if (mark.untilNext > 1e-6) return
  mark.untilNext += ALONE.fire.every
  const hero = world.heroes[mark.hero]!
  hurtEnemy(world, hero, enemy, {
    damage: ALONE.fire.damage * statsOf(hero).damage,
    push: 0,
    weight: 0,
    strong: false,
    source: 'burn',
  })
}

// To call once circles have set the pace of enemies.
export const stepMarks = (world: World): void => {
  for (const enemy of [...world.enemies]) {
    // Beaten by the combination of another one.
    if (!world.enemies.includes(enemy)) continue
    enemy.spent = Math.max(0, enemy.spent - STEP)
    if (!enemy.marks.length) continue
    if (enemy.marks.length > 1) {
      if (isHittable(enemy)) combine(world, enemy)
      continue
    }
    const [mark] = enemy.marks as [Mark]
    mark.left -= STEP
    if (mark.element === 'frost') enemy.pace *= enemy.boss ? ALONE.frost.bossPace : ALONE.frost.pace
    if (mark.element === 'fire' && isHittable(enemy)) burn(world, enemy, mark)
    if (mark.left <= 0) enemy.marks = []
  }
}
