import { distance } from '../geometry/polygon.ts'
import { isHittable } from './condition.ts'
import { ALONE, type Element, MARK, type Trigger } from './elements.ts'
import type { Enemy, Hero, World } from './state.ts'
import { statsOf } from './stats.ts'

export const putMark = (world: World, hero: number, enemy: Enemy, element: Element): void => {
  if (enemy.spent > 0 || !world.enemies.includes(enemy) || !isHittable(enemy)) return
  const known = enemy.marks.find((mark) => mark.element === element)
  if (known) {
    known.left = MARK.seconds
    return
  }
  enemy.marks.push({ element, hero, left: MARK.seconds, untilNext: ALONE.fire.every })
  world.events.push({ type: 'marked', id: enemy.id, element, x: enemy.x, y: enemy.y })
}

// An element the enemy does not carry yet comes first, so that a hero with two of them combines them.
export const markEnemy = (world: World, hero: Hero, enemy: Enemy, trigger: Trigger): void => {
  const { elements } = statsOf(hero)
  const own = elements[trigger]
  if (!own.length) return
  const isCarried = (element: Element) => enemy.marks.some((mark) => mark.element === element)
  putMark(world, world.heroes.indexOf(hero), enemy, own.find((element) => !isCarried(element)) ?? own[0]!)
}

// Those around a hero who takes a blow get the elements of what they wear.
export const markAround = (world: World, hero: Hero): void => {
  if (!statsOf(hero).elements.hurt.length) return
  for (const enemy of world.enemies) if (distance(enemy, hero) <= MARK.around + enemy.radius) markEnemy(world, hero, enemy, 'hurt')
}
