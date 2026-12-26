import type { Room } from '../shared/room/compile.ts'
import type { Tier } from '../shared/room/schema.ts'
import { createHero } from '../shared/world/hero.ts'
import { HERO } from '../shared/world/rules.ts'
import { statsOf, type UpgradeId } from '../shared/world/upgrades.ts'
import { createWorld } from '../shared/world/world.ts'
import { type Outcome, playRoom } from './bot.ts'

// What a hero has usually gathered on reaching each tier.
const GATHERED: Record<Tier, UpgradeId[]> = {
  1: [],
  2: ['sharp', 'vigour'],
  3: ['sharp', 'vigour', 'wide', 'swift'],
  boss: ['sharp', 'vigour', 'wide', 'swift', 'double'],
}

// How the simulated player fares in a room, a few fights in a row.
export const tryRoom = (room: Room, fights: number): Outcome[] => {
  const upgrades = GATHERED[room.json.tier]
  const health = Math.min(HERO.health, statsOf(upgrades).maxHealth)
  return Array.from({ length: fights }, (_, i) =>
    playRoom(createWorld([createHero(room.entry, health, upgrades, 0)], { state: i * 7919 + 1 }), room),
  )
}
