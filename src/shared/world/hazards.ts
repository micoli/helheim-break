import { hurtHero } from './harm.ts'
import { isComing } from './hazard.ts'
import { LEFT_SHARE, STEP } from './rules.ts'
import type { Hazard, World } from './state.ts'
import { isWithin } from './threat.ts'

const hurtWithin = (world: World, hazard: Hazard, damage: number): void =>
  world.heroes.forEach((hero, index) => {
    if (!isWithin(hazard, hazard.shape, hero, hero.radius * 0.6)) return
    if (hurtHero(world, index, damage, hazard.by)) hero.chilled = Math.max(hero.chilled, hazard.chills)
  })

const stepHazard = (world: World, hazard: Hazard): void => {
  const wasComing = isComing(hazard)
  hazard.age += STEP
  if (isComing(hazard)) return
  if (!wasComing) return hurtWithin(world, hazard, hazard.damage * LEFT_SHARE)
  const { look, shape, x, y } = hazard
  world.events.push({ type: 'burst', look, shape, x, y })
  hurtWithin(world, hazard, hazard.damage)
}

export const stepHazards = (world: World): void => {
  for (const hazard of world.hazards) stepHazard(world, hazard)
  world.hazards = world.hazards.filter(({ age, fuse, lasts }) => age < fuse + lasts)
}
