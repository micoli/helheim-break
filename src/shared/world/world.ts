import { angleTo } from '../geometry/angle.ts'
import { distance, insideAny } from '../geometry/polygon.ts'
import { areFurther, distanceToSegment } from '../geometry/segment.ts'
import { type Chance, shuffled } from '../random.ts'
import type { Room } from '../room/compile.ts'
import { ENEMY_KINDS } from '../room/schema.ts'
import { stepArrows } from './arrows.ts'
import { stepCircles } from './circles.ts'
import { createEnemy, stepEnemies } from './enemy.ts'
import type { Fight } from './fight.ts'
import { hurtHero, isUntouchable } from './harm.ts'
import { stepHazards } from './hazards.ts'
import { stepHero, throwHero } from './hero.ts'
import { IDLE, type Intent } from './intent.ts'
import { stepMarks } from './marks.ts'
import { DOOR_REACH, HERO, SHOT_RADIUS, STEP, WAVE_PAUSE } from './rules.ts'
import type { Hero, World } from './state.ts'

const FIRST_WAVE = 0.7
const SPAWN_GAP = 4

export const createWorld = (heroes: Hero[], fight: Fight, chance: Chance): World => ({
  time: 0,
  chance,
  fight,
  heroes,
  enemies: [],
  shots: [],
  hazards: [],
  arrows: [],
  circles: [],
  waves: 0,
  untilWave: FIRST_WAVE,
  phase: 'fight',
  isChestOpen: false,
  kills: 0,
  hacksilver: 0,
  nextId: 1,
  events: [],
})

const callWave = (world: World, { spawns }: Room): void => {
  const wave = world.fight.waves[world.waves]!
  const near = (point: { x: number; y: number }) => world.heroes.some((hero) => !hero.isDown && distance(hero, point) < SPAWN_GAP)
  const mixed = shuffled(world.chance, spawns)
  const spots = [...mixed.filter((spot) => !near(spot)), ...mixed.filter(near)]
  const kinds = ENEMY_KINDS.flatMap((kind) => Array.from({ length: wave[kind] ?? 0 }, () => kind))
  kinds.forEach((kind, i) => {
    const spot = spots[i % spots.length]!
    world.enemies.push(createEnemy(world, kind, spot, angleTo(spot, world.heroes[0]!)))
  })
  world.events.push({ type: 'wave', index: world.waves })
  world.waves++
  world.untilWave = WAVE_PAUSE
}

const stepWaves = (world: World, room: Room): void => {
  if (world.enemies.length) return
  if (world.waves === world.fight.waves.length) {
    world.phase = 'cleared'
    world.shots = []
    world.hazards = []
    world.events.push({ type: 'cleared' })
    return
  }
  world.untilWave -= STEP
  if (world.untilWave <= 0) callWave(world, room)
}

const stepShots = (world: World, { solids, floors }: Room): void => {
  world.shots = world.shots.filter((shot) => {
    shot.x += shot.vx * STEP
    shot.y += shot.vy * STEP
    shot.left -= STEP
    if (shot.left <= 0 || !insideAny(floors, shot)) return false
    if (
      solids.some(
        (solid) => solid.kind !== 'pit' && !areFurther(solid, shot, shot, SHOT_RADIUS) && distanceToSegment(solid, shot) < SHOT_RADIUS,
      )
    )
      return false
    const hit = world.heroes.findIndex((hero) => !isUntouchable(hero) && distance(hero, shot) < HERO.radius + SHOT_RADIUS)
    if (hit < 0) return true
    if (hurtHero(world, hit, shot.damage, shot.by)) throwHero(world.heroes[hit]!, Math.atan2(shot.vy, shot.vx), shot.pushes)
    return false
  })
}

// Advances the world by one step, in place.
export const stepWorld = (world: World, room: Room, intents: readonly Intent[]): void => {
  world.events = []
  world.time += STEP
  world.heroes.forEach((_, index) => stepHero(world, room, index, intents[index] ?? IDLE))
  stepArrows(world, room)
  stepCircles(world)
  stepMarks(world)
  if (world.phase !== 'fight') return
  stepEnemies(world, room)
  stepShots(world, room)
  stepHazards(world)
  if (world.heroes.every(({ isDown }) => isDown)) world.phase = 'lost'
  else stepWaves(world, room)
}

export const doorReached = ({ phase, heroes }: World, { doors }: Room): number | null => {
  if (phase !== 'cleared') return null
  const index = doors.findIndex((door) => heroes.some((hero) => !hero.isDown && distanceToSegment(door, hero) < DOOR_REACH))
  return index < 0 ? null : index
}
