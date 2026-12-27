import { distance } from '../geometry/polygon.ts'
import { isHittable } from './condition.ts'
import { hurtEnemy, leech } from './harm.ts'
import { STEP } from './rules.ts'
import { SPECIALS } from './specials.ts'
import type { Circle, Enemy, World } from './state.ts'

const { every, pace, push, weight } = SPECIALS.runes

const holds = (circle: Circle, enemy: Enemy): boolean => distance(circle, enemy) <= circle.radius + enemy.radius

const burn = (world: World, circle: Circle): void => {
  circle.untilNext += every
  world.events.push({ type: 'pulse', id: circle.id })
  const hero = world.heroes[circle.hero]!
  for (const enemy of world.enemies.filter((each) => isHittable(each) && holds(circle, each))) {
    hurtEnemy(world, hero, enemy, { damage: circle.damage, push, weight, strong: false, source: 'special' })
    if (circle.struck.includes(enemy.id)) continue
    circle.struck.push(enemy.id)
    leech(hero, 1)
  }
}

export const stepCircles = (world: World): void => {
  for (const circle of world.circles) {
    circle.left -= STEP
    circle.untilNext -= STEP
    if (circle.untilNext <= 1e-6) burn(world, circle)
  }
  world.circles = world.circles.filter(({ left }) => left > 1e-6)
  for (const enemy of world.enemies) enemy.pace = world.circles.some((circle) => holds(circle, enemy)) ? pace : 1
}
