import { distance, type Point } from '../geometry/polygon.ts'
import { distanceToSegment } from '../geometry/segment.ts'
import { isFree, isGround, type Room } from '../room/compile.ts'
import { assistedAim, rangedAim, straightAim } from './aim.ts'
import { loose } from './arrows.ts'
import { CLASSES } from './classes.ts'
import { isHittable } from './condition.ts'
import { hurtEnemy } from './harm.ts'
import type { Intent } from './intent.ts'
import { STEP } from './rules.ts'
import { SPECIALS, type Special, type SpecialName } from './specials.ts'
import type { Enemy, Hero, World } from './state.ts'
import { healedBy, type Stats } from './stats.ts'

type Rules<K extends SpecialName> = Extract<Special, { kind: K }>

const FLASH_STEP = 0.1

export const specialOf = ({ class: name }: Pick<Hero, 'class'>): Special => SPECIALS[CLASSES[name].special]

export const specialAim = (world: World, room: Room, hero: Hero, intent: Intent): number => {
  const special = specialOf(hero)
  switch (special.kind) {
    case 'flash':
      return straightAim(world, hero, intent)
    case 'fan':
      return rangedAim(world, room, hero, intent, special.range, special.radius)
    case 'runes':
      return assistedAim(world, hero, intent)
    case 'whirl':
      return hero.facing
  }
}

// The furthest place on the line where the hero can stand, over pits but not through walls.
export const flashEnd = (room: Room, { x, y, radius }: Hero, angle: number, length: number): Point => {
  let end: Point = { x, y }
  for (let gap = FLASH_STEP; gap <= length + 1e-6; gap += FLASH_STEP) {
    const next = { x: x + Math.cos(angle) * gap, y: y + Math.sin(angle) * gap }
    if (!isGround(room, next, true) || room.solids.some((solid) => solid.kind !== 'pit' && distanceToSegment(solid, next) < radius * 0.6))
      break
    if (isFree(room, next, radius)) end = next
  }
  return end
}

// For each enemy hit by the special.
const leech = (hero: Hero, count: number, stats: Stats): void => {
  if (stats.leech) hero.health = healedBy(hero, count * stats.leech)
}

const strike = (world: World, hero: Hero, { damage, push, weight }: Special, stats: Stats, touches: (enemy: Enemy) => boolean): void => {
  const hit = world.enemies.filter((enemy) => isHittable(enemy) && touches(enemy))
  for (const enemy of hit) hurtEnemy(world, hero, enemy, { damage: damage * stats.special, push, weight, strong: true, source: 'special' })
  leech(hero, hit.length, stats)
}

const whirl = (world: World, hero: Hero, index: number, special: Rules<'whirl'>, stats: Stats): void => {
  const radius = special.radius * stats.radius
  world.events.push({ type: 'special', kind: 'whirl', hero: index, radius, x: hero.x, y: hero.y })
  strike(world, hero, special, stats, (enemy) => distance(hero, enemy) <= radius + enemy.radius)
  world.shots = world.shots.filter((shot) => distance(hero, shot) > radius)
}

const flash = (world: World, room: Room, hero: Hero, index: number, special: Rules<'flash'>, stats: Stats): void => {
  const radius = special.radius * stats.radius
  const from = { x: hero.x, y: hero.y }
  const to = flashEnd(room, hero, hero.facing, special.length)
  Object.assign(hero, to)
  hero.safe = Math.max(hero.safe, special.safeSeconds)
  world.events.push({ type: 'special', kind: 'flash', hero: index, radius, ...from, to })
  strike(world, hero, special, stats, (enemy) => distanceToSegment({ a: from, b: to }, enemy) <= radius + enemy.radius)
}

const fan = (world: World, hero: Hero, index: number, special: Rules<'fan'>, stats: Stats): void => {
  const { arrows, half, range, speed, push, weight } = special
  const radius = special.radius * stats.radius
  world.events.push({ type: 'special', kind: 'fan', hero: index, radius, x: hero.x, y: hero.y })
  const struck: number[] = []
  const volley = {
    hero: index,
    look: 'arrow',
    speed,
    range,
    radius,
    pierces: true,
    struck,
    push,
    weight,
    strong: true,
    source: 'special',
  } as const
  for (let i = 0; i < arrows; i++) {
    const angle = hero.facing - half + (2 * half * i) / (arrows - 1)
    loose(world, { ...volley, angle, damage: special.damage * stats.special })
  }
}

const drawRunes = (world: World, hero: Hero, index: number, special: Rules<'runes'>, stats: Stats): void => {
  const radius = special.radius * stats.radius
  const { x, y } = hero
  world.events.push({ type: 'special', kind: 'runes', hero: index, radius, x, y })
  world.circles.push({
    id: world.nextId++,
    hero: index,
    x,
    y,
    radius,
    left: special.lasts,
    untilNext: STEP,
    damage: special.damage * stats.special,
  })
}

export const landSpecial = (world: World, room: Room, hero: Hero, index: number, stats: Stats): void => {
  const special = specialOf(hero)
  switch (special.kind) {
    case 'whirl':
      return whirl(world, hero, index, special, stats)
    case 'flash':
      return flash(world, room, hero, index, special, stats)
    case 'fan':
      return fan(world, hero, index, special, stats)
    case 'runes':
      return drawRunes(world, hero, index, special, stats)
  }
}
