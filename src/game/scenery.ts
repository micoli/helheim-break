import type { PropName } from '../shared/room/catalog.ts'
import type { Ground } from '../shared/room/schema.ts'
import type { CommonKind } from '../shared/world/rules.ts'

export interface GroundLook {
  base: string
  specks: readonly string[]
  // Draws joints every so many cells.
  joints?: { every: number; color: string; staggered?: boolean }
  blades?: readonly string[]
}

interface Light {
  sun: { color: number; intensity: number }
  sky: { above: number; below: number; intensity: number }
}

interface Colours {
  wall: number
  block: number
  cliff: number
  pit: number
  // What cliffs fade into, all around the room.
  abyss: number
}

export interface Scenery {
  grounds: Record<Ground, GroundLook>
  colours: Colours
  light: Light
  // The models that stand for others, whose rules or footprint they keep.
  looks: Partial<Record<CommonKind, string>>
  props: Partial<Record<PropName, string>>
}

// Rooms keep what tells their grounds apart, whatever the stretch makes of them.
const groundsOf = (paved: GroundLook, loose: GroundLook): Scenery['grounds'] => ({
  concrete: paved,
  tile: { ...paved, joints: { every: 1, color: paved.joints?.color ?? paved.specks[0]! } },
  dirt: { base: loose.base, specks: loose.specks },
  grass: loose,
})

const GATES: Scenery = {
  grounds: {
    grass: { base: '#54693f', specks: ['#4a5d37', '#5f7549', '#465a34'], blades: ['#465a34', '#6a8152'] },
    dirt: { base: '#77634a', specks: ['#6a5741', '#847055'] },
    concrete: { base: '#7d7a74', specks: ['#73706a', '#88857f'], joints: { every: 2, color: '#64615b' } },
    tile: { base: '#6d6a7a', specks: ['#646172', '#777485'], joints: { every: 1, color: '#514e5e' } },
  },
  colours: { wall: 0x5d5869, block: 0x777084, cliff: 0x34303d, pit: 0x2c2733, abyss: 0x0b0a10 },
  light: { sun: { color: 0xffe2bd, intensity: 2.3 }, sky: { above: 0xcfd8ff, below: 0x5a4c44, intensity: 1.7 } },
  looks: {},
  props: {},
}

const BRIDGE: Scenery = {
  grounds: groundsOf(
    { base: '#7d6c48', specks: ['#716140', '#8a7853'], joints: { every: 1, color: '#54472d', staggered: true } },
    { base: '#5f6b72', specks: ['#556067', '#6c7980', '#4d585f'], blades: ['#4d585f', '#7b8990'] },
  ),
  colours: { wall: 0x7d6637, block: 0x75705f, cliff: 0x3e4a55, pit: 0x27465c, abyss: 0x0b1c2b },
  light: { sun: { color: 0xd5e4ff, intensity: 2.2 }, sky: { above: 0xb9d2ff, below: 0x4b4a45, intensity: 1.7 } },
  looks: { rusher: 'oathbreaker', shooter: 'bridge-watcher' },
  props: { statue: 'bridge-pillar', barrel: 'chain-coil' },
}

const SHORE: Scenery = {
  grounds: groundsOf(
    { base: '#767a64', specks: ['#6b6f5a', '#838770'], joints: { every: 2, color: '#50543f' } },
    { base: '#565f45', specks: ['#4b543b', '#626c50', '#3f4a34'], blades: ['#3f4a34', '#7d8a5c'] },
  ),
  colours: { wall: 0x5a6349, block: 0x868870, cliff: 0x323c26, pit: 0x3f5c1f, abyss: 0x0e180b },
  light: { sun: { color: 0xe9f2b4, intensity: 2.1 }, sky: { above: 0xc3dfb4, below: 0x44503a, intensity: 1.6 } },
  looks: { shooter: 'drowned', brute: 'bloated' },
  props: { rock: 'bone-heap', statue: 'serpent-totem' },
}

const SHIP: Scenery = {
  grounds: groundsOf(
    { base: '#66594b', specks: ['#5a4e41', '#726555'], joints: { every: 1, color: '#3c332a', staggered: true } },
    { base: '#8b8272', specks: ['#7c7364', '#9a9181', '#6d6558'], blades: ['#6d6558', '#aaa18f'] },
  ),
  colours: { wall: 0x4d4036, block: 0x6e6152, cliff: 0x32292a, pit: 0x203244, abyss: 0x0a121e },
  light: { sun: { color: 0xd3deef, intensity: 2.1 }, sky: { above: 0xa9bedb, below: 0x413c3a, intensity: 1.6 } },
  looks: { rusher: 'deckhand', brute: 'oarsman' },
  props: { logs: 'keel-ribs', 'crate-long': 'rowing-bench' },
}

const CRAGS: Scenery = {
  grounds: groundsOf(
    { base: '#8b909a', specks: ['#7e838d', '#999ea8'], joints: { every: 2, color: '#676c76' } },
    { base: '#8d8762', specks: ['#7f7956', '#9b956f', '#726c4c'], blades: ['#726c4c', '#b0a97f'] },
  ),
  colours: { wall: 0x747c8a, block: 0x949ba8, cliff: 0x5f6a7c, pit: 0x4f5c70, abyss: 0x35465c },
  light: { sun: { color: 0xfff3d9, intensity: 2.5 }, sky: { above: 0xd9e8ff, below: 0x66686a, intensity: 1.7 } },
  looks: { rusher: 'plucked', brute: 'crag-breaker' },
  props: { 'big-rock': 'nest', rock: 'feather-cairn' },
}

const CAVE: Scenery = {
  grounds: groundsOf(
    { base: '#5e4f4d', specks: ['#534544', '#6b5b58'], joints: { every: 2, color: '#3c302f' } },
    { base: '#665046', specks: ['#58443b', '#745d52', '#493830'], blades: ['#493830', '#86685a'] },
  ),
  colours: { wall: 0x4f3d3c, block: 0x6b5450, cliff: 0x4a2219, pit: 0x7a2a12, abyss: 0x160705 },
  light: { sun: { color: 0xffcfa6, intensity: 2.2 }, sky: { above: 0xb3a6b0, below: 0x65402f, intensity: 1.6 } },
  looks: { rusher: 'whelp', shooter: 'cave-watcher' },
  props: { 'big-rock': 'stalagmites', lamppost: 'kennel-post' },
}

const IRON_WOOD: Scenery = {
  grounds: groundsOf(
    { base: '#5d5b5e', specks: ['#525053', '#69676a'], joints: { every: 2, color: '#3f3d40' } },
    { base: '#6d4a33', specks: ['#5e3f2b', '#80573a', '#4b3626'], blades: ['#4b3626', '#a0653a'] },
  ),
  colours: { wall: 0x45464d, block: 0x5c5d66, cliff: 0x33292a, pit: 0x2a2426, abyss: 0x0c0c0f },
  light: { sun: { color: 0xf0d0a8, intensity: 2.1 }, sky: { above: 0xb4bccb, below: 0x4c3a30, intensity: 1.6 } },
  looks: { rusher: 'wolfskin', shooter: 'wood-stalker' },
  props: { lamppost: 'iron-tree', well: 'iron-stump' },
}

const ROOTS: Scenery = {
  grounds: groundsOf(
    { base: '#7a5c3c', specks: ['#6c5033', '#8a6a47'], joints: { every: 2, color: '#523c25', staggered: true } },
    { base: '#5c6a34', specks: ['#505d2c', '#6b7a3f', '#465226'], blades: ['#465226', '#8b9a50'] },
  ),
  colours: { wall: 0x654a30, block: 0x7f6240, cliff: 0x40301c, pit: 0x5e4212, abyss: 0x140e06 },
  light: { sun: { color: 0xffd68a, intensity: 2.4 }, sky: { above: 0xd6dfb0, below: 0x5c452a, intensity: 1.6 } },
  looks: { shooter: 'root-seer', brute: 'barkskin' },
  props: { logs: 'gnawed-root', rock: 'amber-knot' },
}

const FROZEN_SEA: Scenery = {
  grounds: groundsOf(
    { base: '#7ea3b8', specks: ['#7298ad', '#8db1c5'], joints: { every: 2, color: '#5c8299' } },
    { base: '#a9bac6', specks: ['#9cadba', '#b8c8d3', '#8fa2b0'], blades: ['#8fa2b0', '#c9d6df'] },
  ),
  colours: { wall: 0x6b90a8, block: 0x8fb2c6, cliff: 0x3c6480, pit: 0x1f4a66, abyss: 0x0b2234 },
  light: { sun: { color: 0xe2f0ff, intensity: 2 }, sky: { above: 0xc6defa, below: 0x546676, intensity: 1.5 } },
  looks: { shooter: 'ice-watcher', brute: 'rime-brute' },
  props: { 'big-rock': 'ice-shard', barrel: 'frozen-cask' },
}

const HALL: Scenery = {
  grounds: groundsOf(
    { base: '#4d4660', specks: ['#443e55', '#585069'], joints: { every: 2, color: '#8a7a55' } },
    { base: '#5b4a5a', specks: ['#4f404f', '#695668', '#443743'], blades: ['#443743', '#7f6a7c'] },
  ),
  colours: { wall: 0x3d3650, block: 0x5d5474, cliff: 0x2b2440, pit: 0x1c2f3c, abyss: 0x07060d },
  light: { sun: { color: 0xd3c4ff, intensity: 2.3 }, sky: { above: 0xb3c3ee, below: 0x43344c, intensity: 1.7 } },
  looks: { rusher: 'hall-servant', shooter: 'hall-guard' },
  props: { statue: 'hall-pillar', barrel: 'brazier' },
}

// From the first stretch to the last.
export const SCENERIES: readonly Scenery[] = [GATES, BRIDGE, SHORE, SHIP, CRAGS, CAVE, IRON_WOOD, ROOTS, FROZEN_SEA, HALL]

export const sceneryOf = (stretch: number): Scenery => SCENERIES[stretch - 1]!
