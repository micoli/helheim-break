import type { Point } from '../geometry/polygon.ts'
import type { Chance } from '../random.ts'
import type { EnemyKind } from '../room/schema.ts'
import type { Attributes } from './attributes.ts'
import type { BossName } from './bosses.ts'
import type { ClassName } from './classes.ts'
import type { CombinationName, Element, Trigger } from './elements.ts'
import type { Equipment } from './equipment.ts'
import type { Fight } from './fight.ts'
import type { Gifts } from './gifts.ts'
import type { ItemId } from './items.ts'
import type { CommonKind, MoveName, Shape } from './rules.ts'
import type { ArrowLook, Blow, WeaponName } from './weapons.ts'

export interface Body extends Point {
  radius: number
  // In radians, 0 towards +x.
  facing: number
}

// Whoever may beat a hero: a boss goes by its name.
export type Foe = CommonKind | BossName

export type HeroAction =
  | { kind: 'attack'; blow: number; age: number; landed: boolean; riposte: boolean }
  | { kind: 'special'; age: number; landed: boolean }
  | { kind: 'dash'; age: number; angle: number; overPits: boolean; struck: number[] }

// What a hero keeps from room to room.
export interface HeroSheet {
  class: ClassName
  health: number
  attributes: Attributes
  // Those held when the run started.
  gifts: Gifts
  weapon: WeaponName
  equipment: Equipment
  // Those of this floor, the same one possibly several times.
  items: ItemId[]
  // Blows still absorbed.
  shield: number
  // In the whole run.
  revivesUsed: number
}

export interface Hero extends Body, HeroSheet {
  action: HeroAction | null
  // An order given too early, carried out as soon as possible.
  asked: { kind: 'attack' | 'special' | 'dash'; left: number } | null
  // The next blow of the chain, and how long it stays so.
  combo: { next: number; left: number }
  dashes: number
  dashRecharge: number
  specialRecharge: number
  // Seconds left during which nothing hurts them.
  safe: number
  sinceDash: number
  moving: boolean
  push: Point
  // Seconds left during which they walk slowly.
  chilled: number
  isDown: boolean
  // Who dealt the last blow.
  slainBy: Foe | null
}

export type EnemyState = 'appearing' | 'moving' | 'warning' | 'striking' | 'recovering' | 'stunned' | 'raging'

// An element an enemy carries for a while, and the hero it comes from.
export interface Mark {
  element: Element
  hero: number
  left: number
  untilNext: number
}

export interface Enemy extends Body {
  id: number
  kind: EnemyKind
  boss: BossName | null
  // Called by a boss, and thus worth no hacksilver.
  isSummoned: boolean
  health: number
  maxHealth: number
  state: EnemyState
  // Seconds since the state began.
  age: number
  // How long a stun lasts.
  stun: number
  move: MoveName | null
  // Those that follow at once.
  next: MoveName[]
  // How many times it called others.
  calls: number
  // Where a leap, or what it throws, comes down.
  aim: Point | null
  cooldown: number
  // Heroes the current move already hit.
  struck: number[]
  push: Point
  moving: boolean
  // The share of it left by what slows them.
  pace: number
  marks: Mark[]
  // Seconds left during which it takes no element.
  spent: number
  enraged: boolean
}

export interface Shot extends Point {
  id: number
  vx: number
  vy: number
  damage: number
  left: number
  pushes: number
  by: Foe
}

export type HazardLook = 'blow' | 'venom' | 'fire' | 'frost' | 'feather'

// Something coming down on the ground, or staying there: it hurts heroes once its fuse is over, then as long as it lasts.
export interface Hazard extends Body {
  id: number
  shape: Shape
  look: HazardLook
  age: number
  fuse: number
  lasts: number
  damage: number
  chills: number
  by: Foe
}

// Sent by a hero.
export interface Arrow extends Point {
  id: number
  hero: number
  look: ArrowLook
  angle: number
  speed: number
  range: number
  flown: number
  radius: number
  damage: number
  push: number
  weight: number
  strong: boolean
  source: Trigger
  pierces: boolean
  near?: NonNullable<Blow['arrow']>['near']
  // Shared by the arrows of a same volley.
  struck: number[]
}

// Of runes, on the ground.
export interface Circle extends Point {
  id: number
  hero: number
  radius: number
  left: number
  untilNext: number
  damage: number
  // Those hit already, who give health back only once.
  struck: number[]
}

// What hurts an enemy.
export type HitSource = Trigger | 'burn' | 'combination'

// What happened during a step, for the drawing and the sounds.
export type GameEvent =
  | { type: 'swing'; hero: number; weapon: WeaponName; blow: number; angle: number; reach: number; half: number; x: number; y: number }
  | { type: 'special'; kind: 'whirl' | 'fan' | 'runes'; hero: number; radius: number; x: number; y: number }
  | { type: 'special'; kind: 'flash'; hero: number; radius: number; x: number; y: number; to: Point }
  | { type: 'pulse'; id: number }
  | { type: 'dash'; hero: number; x: number; y: number }
  | { type: 'enemy-hit'; id: number; damage: number; strong: boolean; critical: boolean; source: HitSource; x: number; y: number }
  | { type: 'enemy-died'; id: number; kind: EnemyKind; facing: number; x: number; y: number }
  | { type: 'hero-hit'; hero: number; damage: number; x: number; y: number }
  | { type: 'marked'; id: number; element: Element; x: number; y: number }
  | { type: 'combined'; id: number; kind: CombinationName; x: number; y: number }
  | { type: 'leapt'; x: number; y: number; to: Point }
  | { type: 'absorbed' | 'hero-revived' | 'hero-died'; hero: number; x: number; y: number }
  | { type: 'warning' | 'struck'; id: number; move: MoveName; x: number; y: number }
  | { type: 'crashed' | 'enraged' | 'blocked'; id: number; x: number; y: number }
  | { type: 'burst'; look: HazardLook; shape: Shape; x: number; y: number }
  | { type: 'wave'; index: number }
  | { type: 'cleared' }

export interface World {
  time: number
  chance: Chance
  fight: Fight
  heroes: Hero[]
  enemies: Enemy[]
  shots: Shot[]
  hazards: Hazard[]
  arrows: Arrow[]
  circles: Circle[]
  // How many waves have appeared.
  waves: number
  untilWave: number
  phase: 'fight' | 'cleared' | 'lost'
  isChestOpen: boolean
  kills: number
  // Won in this room so far.
  hacksilver: number
  nextId: number
  events: GameEvent[]
}
