import { distance, insideAny } from '../geometry/polygon.ts'
import { distanceToSegment } from '../geometry/segment.ts'
import { isClear, type Room } from '../room/compile.ts'
import { isHittable } from './condition.ts'
import { hurtEnemy, leech } from './harm.ts'
import { STEP } from './rules.ts'
import type { Arrow, World } from './state.ts'

// What a solid leaves of the width of an arrow, so that a wide one does not catch on every corner.
const SLIM = 0.15

type Loosed = Omit<Arrow, 'id' | 'x' | 'y' | 'flown'>

export const loose = (world: World, arrow: Loosed): void => {
  const { x, y } = world.heroes[arrow.hero]!
  world.arrows.push({ id: world.nextId++, x, y, flown: 0, ...arrow })
}

const strike = (world: World, arrow: Arrow, from: { x: number; y: number }): void => {
  const { hero, radius, struck, near, damage, push, weight, strong, source, pierces } = arrow
  const met = world.enemies
    .filter((enemy) => isHittable(enemy) && !struck.includes(enemy.id))
    .filter((enemy) => distanceToSegment({ a: from, b: arrow }, enemy) < radius + enemy.radius)
    .sort((a, b) => distance(a, from) - distance(b, from))
  for (const enemy of pierces ? met : met.slice(0, 1)) {
    struck.push(enemy.id)
    const isNear = near !== undefined && arrow.flown < near.within - enemy.radius
    const blow = isNear ? { damage: damage * near.damage, weight: 0 } : { damage, weight }
    hurtEnemy(world, world.heroes[hero]!, enemy, { ...blow, push, strong, source })
    if (source === 'special') leech(world.heroes[hero]!, 1)
  }
}

const isDone = ({ pierces, struck, flown, range }: Arrow): boolean => flown >= range || (!pierces && struck.length > 0)

export const stepArrows = (world: World, room: Room): void => {
  world.arrows = world.arrows.filter((arrow) => {
    const from = { x: arrow.x, y: arrow.y }
    arrow.x += Math.cos(arrow.angle) * arrow.speed * STEP
    arrow.y += Math.sin(arrow.angle) * arrow.speed * STEP
    arrow.flown += arrow.speed * STEP
    if (!insideAny(room.floors, arrow) || !isClear(room, from, arrow, Math.min(SLIM, arrow.radius), true)) return false
    strike(world, arrow, from)
    return !isDone(arrow)
  })
}
