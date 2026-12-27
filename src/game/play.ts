import { compileRoom, type Room } from '../shared/room/compile.ts'
import type { RoomJson } from '../shared/room/schema.ts'
import type { Attributes } from '../shared/world/attributes.ts'
import { type BossName, stretchOf } from '../shared/world/bosses.ts'
import { specialOf } from '../shared/world/cast.ts'
import type { ClassName } from '../shared/world/classes.ts'
import type { Equipment } from '../shared/world/equipment.ts'
import type { Ending } from '../shared/world/facts.ts'
import { IDLE } from '../shared/world/intent.ts'
import type { ItemId } from '../shared/world/items.ts'
import { STEP } from '../shared/world/rules.ts'
import {
  choicesOf,
  type DoorOffer,
  enterRoom,
  giveReward,
  goThrough,
  heldIn,
  isChestReached,
  isFloorDone,
  isLastRoom,
  offersOf,
  openChest,
  pickItem,
  type Run,
} from '../shared/world/run.ts'
import type { Foe, GameEvent, World } from '../shared/world/state.ts'
import { statsOf } from '../shared/world/stats.ts'
import type { WeaponName } from '../shared/world/weapons.ts'
import { doorReached, stepWorld } from '../shared/world/world.ts'
import type { Speaker } from '../sound/speaker.ts'
import { Controls } from './controls.ts'
import { forgetRun, saveRun } from './save.ts'
import { Stage } from './stage.ts'

const LONGEST_FRAME = 0.1
const LEAVE_SECONDS = 0.35
// Time enough to see the last enemy fall.
const REWARD_SECONDS = 0.9
const OVER_SECONDS = 1.8
// A room without doors is left by itself.
const DEPART_SECONDS = 1.1

export type Phase = 'fight' | 'choice' | 'doors' | 'leaving' | 'left' | Ending

// All the interface shows, renewed only when something in it changes.
export interface View {
  phase: Phase
  paused: boolean
  floor: number
  // From 1, on this floor.
  room: number
  isBossRoom: boolean
  wave: number
  waves: number
  health: number
  maxHealth: number
  // How much of its health is left, from 0 to 1.
  boss: { name: BossName; health: number } | null
  dashes: number
  maxDashes: number
  // How much of the special has recharged, from 0 to 1.
  special: number
  hacksilver: number
  attributes: Attributes
  class: ClassName
  weapon: WeaponName
  equipment: Equipment
  items: readonly ItemId[]
  shield: number
  // The floor items to pick one from.
  choices: readonly ItemId[]
  // Whether a chest waits to be opened.
  hasChest: boolean
  // What the chest of this room gave.
  found: ItemId | null
  // Those of the whole run.
  time: number
  kills: number
  slainBy: Foe | null
}

export interface PlayOptions {
  run: Run
  rooms: readonly RoomJson[]
  speaker: Speaker
  // Stays the same from a render to the next.
  onHalt: (run: Run) => void
  // As soon as the last fight of a floor is won, so that closing the game loses nothing. Stays the same as well.
  onFloorWon: (run: Run) => void
  // Once, as soon as the run is decided. Stays the same as well.
  onRunOver: (run: Run, ending: Ending, slainBy: Foe | null) => void
  // A room tried from the editor is neither saved nor followed by another.
  isTrial: boolean
}

export class Play {
  readonly controls: Controls
  private readonly stage: Stage
  private readonly options: PlayOptions
  private readonly listeners = new Set<() => void>()
  private readonly listening = new AbortController()
  private run: Run
  private room!: Room
  private world!: World
  private offers: (DoorOffer | null)[] = []
  private phase: Phase = 'fight'
  // Since the phase began.
  private age = 0
  private offer: DoorOffer | null = null
  private choices: ItemId[] = []
  private found: ItemId | null = null
  // When the fight ended, during the pause that follows.
  private endedAt: number | null = null
  // The time of the world when the last blow of the run was struck.
  private decidedAt: number | null = null
  private paused = false
  private late = 0
  private frozen = 0
  private last: number | null = null
  private frame = 0
  private shown!: View

  constructor(canvas: HTMLCanvasElement, options: PlayOptions) {
    this.options = options
    this.run = options.run
    this.stage = new Stage(canvas)
    this.controls = new Controls(canvas, () => this.pause(!this.paused))
    this.enter()
    const hide = () => document.hidden && this.pause(true)
    document.addEventListener('visibilitychange', hide, { signal: this.listening.signal })
    this.frame = requestAnimationFrame(this.tick)
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }
  readonly view = (): View => this.shown

  markIn(layer: HTMLElement | null): void {
    this.stage.marks.drawIn(layer)
  }

  pause(paused: boolean): void {
    if (this.isOver || this.isDecided) return
    this.paused = paused
    this.options.speaker.surround(paused ? null : stretchOf(this.run.floor))
    this.controls.release()
    this.publish()
  }

  pick(id: ItemId): void {
    if (this.phase !== 'choice') return
    pickItem(this.run, this.world, id)
    this.openDoors()
  }

  giveUp(): void {
    if (this.isOver) return
    // Once decided, the run already has its ending.
    if (!this.isDecided) this.conclude('abandoned')
    this.paused = false
    this.finish('abandoned')
  }

  private get isOver(): boolean {
    return this.phase === 'won' || this.phase === 'lost' || this.phase === 'abandoned'
  }

  private get isLast(): boolean {
    return this.options.isTrial || isLastRoom(this.run)
  }

  // Only the summary is left to come.
  private get isDecided(): boolean {
    const { phase } = this.world
    return phase === 'lost' || (phase === 'cleared' && this.isLast)
  }

  private enter(): void {
    const { rooms, isTrial } = this.options
    this.room = compileRoom(rooms.find(({ id }) => id === this.run.rooms.at(-1))!)
    this.world = enterRoom(this.run, this.room)
    this.offer = null
    this.found = null
    this.stage.enter(this.room, this.world)
    this.options.speaker.surround(stretchOf(this.run.floor))
    if (!isTrial) saveRun(this.run)
    this.go('fight')
  }

  private go(phase: Phase): void {
    this.phase = phase
    this.age = 0
    this.publish()
  }

  private readonly tick = (now: number): void => {
    this.frame = requestAnimationFrame(this.tick)
    const frame = this.last === null ? STEP : (now - this.last) / 1000
    this.last = now
    const seconds = Math.min(LONGEST_FRAME, frame)
    const isStill = this.paused || this.phase === 'abandoned' || this.phase === 'left'
    if (!isStill) this.advance(seconds)
    this.stage.render(this.world, this.late / STEP, STEP, isStill ? 0 : seconds, frame)
    this.publish()
  }

  private advance(seconds: number): void {
    this.age += seconds
    if (this.frozen > 0) {
      this.frozen -= seconds
      return
    }
    this.late += seconds
    while (this.late >= STEP) {
      this.late -= STEP
      this.stage.remember(this.world)
      if (this.phase !== 'leaving') this.step()
    }
    this.followPhase()
  }

  private step(): void {
    const { world } = this
    const intent = this.phase === 'choice' ? IDLE : this.controls.intent(world.heroes[0]!, (pointer) => this.stage.groundAt(pointer))
    stepWorld(world, this.room, [intent])
    if (this.isDecided) this.decidedAt ??= world.time
    if (world.events.some(({ type }) => type === 'cleared')) this.settle()
    this.stage.tell(world.events)
    this.options.speaker.tell(world.events)
    for (const event of world.events) this.frozen = Math.max(this.frozen, freezeOf(event))
  }

  private settle(): void {
    if (this.options.isTrial || !isFloorDone(this.run)) return
    this.options.onFloorWon(this.run)
    if (this.isLast) this.conclude('won')
  }

  private followPhase(): void {
    const { world, phase, age } = this
    if (phase === 'leaving') return age >= LEAVE_SECONDS ? this.leave() : undefined
    if (world.phase === 'lost' && phase === 'fight') {
      // At once, so that closing the game does not undo a death.
      if (this.endedAt === null) this.conclude('lost')
      return this.afterwards(OVER_SECONDS, () => this.finish('lost'))
    }
    if (world.phase === 'cleared' && phase === 'fight') {
      if (this.isLast) return this.afterwards(OVER_SECONDS, () => this.finish('won'))
      return this.afterwards(REWARD_SECONDS, () => this.reward())
    }
    if (phase !== 'doors') return
    if (!this.room.doors.length) return age >= DEPART_SECONDS ? this.leaveBy(this.offers[0]!) : undefined
    if (isChestReached(world, this.room)) this.takeFromChest()
    const door = doorReached(world, this.room)
    const offer = door === null ? null : (this.offers[door] ?? null)
    if (offer) this.leaveBy(offer)
  }

  private leaveBy(offer: DoorOffer): void {
    this.offer = offer
    this.options.speaker.play('door')
    this.go('leaving')
  }

  private afterwards(delay: number, then: () => void): void {
    this.endedAt ??= this.age
    if (this.age - this.endedAt < delay) return
    this.endedAt = null
    then()
  }

  private forget(): void {
    if (!this.options.isTrial) forgetRun()
  }

  private conclude(ending: Ending): void {
    this.forget()
    if (!this.options.isTrial) this.options.onRunOver(this.run, ending, this.world.heroes[0]!.slainBy)
  }

  private finish(phase: Ending): void {
    this.options.speaker.play(phase === 'won' ? 'won' : 'lost')
    this.go(phase)
  }

  private reward(): void {
    giveReward(this.run, this.world)
    this.choices = choicesOf(this.run)
    if (!this.choices.length) return this.openDoors()
    this.controls.release()
    this.go('choice')
  }

  private takeFromChest(): void {
    this.found = openChest(this.run, this.world)
    this.stage.openChest(this.room.chest!)
    this.options.speaker.play('reward')
  }

  private openDoors(): void {
    this.choices = []
    this.controls.release()
    this.options.speaker.play('reward')
    this.offers = offersOf(this.run)
    this.stage.openDoors(this.offers)
    this.go('doors')
  }

  private leave(): void {
    const next = goThrough(this.run, this.world, this.offer!, this.options.rooms)
    if (next.halt) {
      this.go('left')
      return this.options.onHalt(next)
    }
    this.run = next
    this.enter()
  }

  private publish(): void {
    const next = this.look()
    if (this.shown && JSON.stringify(next) === JSON.stringify(this.shown)) return
    this.shown = next
    for (const listener of this.listeners) listener()
  }

  private look(): View {
    const { world, run, phase, paused } = this
    const hero = world.heroes[0]!
    const stats = statsOf(hero)
    const boss = world.enemies.find((enemy) => enemy.boss)
    return {
      phase,
      paused,
      floor: run.floor,
      room: run.rooms.length,
      isBossRoom: this.room.json.kind === 'boss',
      wave: world.waves,
      waves: world.fight.waves.length,
      health: Math.ceil(hero.health),
      maxHealth: stats.maxHealth,
      boss: boss?.boss ? { name: boss.boss, health: Math.max(0, Math.round((boss.health / boss.maxHealth) * 200) / 200) } : null,
      dashes: hero.dashes,
      maxDashes: stats.dashes,
      special: Math.round((1 - hero.specialRecharge / (specialOf(hero).recharge * stats.recharge)) * 50) / 50,
      hacksilver: heldIn(run, world),
      attributes: hero.attributes,
      class: hero.class,
      weapon: hero.weapon,
      equipment: hero.equipment,
      items: hero.items,
      shield: hero.shield,
      choices: this.choices,
      hasChest: this.room.chest !== null && !world.isChestOpen,
      found: this.found,
      time: Math.floor(run.time + (this.decidedAt ?? world.time)),
      kills: run.kills + world.kills,
      slainBy: hero.slainBy,
    }
  }

  dispose(): void {
    cancelAnimationFrame(this.frame)
    this.listening.abort()
    this.controls.dispose()
    this.options.speaker.surround(null)
    this.stage.dispose()
  }
}

// A blow that matters holds the world still for an instant.
const freezeOf = (event: GameEvent): number => {
  if (event.type === 'enemy-hit' && event.source === 'burn') return 0
  if (event.type === 'combined') return 0.05
  if (event.type === 'enemy-hit') return event.strong || event.critical ? 0.06 : 0.025
  if (event.type === 'hero-hit') return 0.08
  if (event.type === 'enemy-died' && event.kind === 'boss') return 0.35
  return 0
}
