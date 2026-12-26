import { compileRoom, type Room } from '../shared/room/compile.ts'
import type { RoomJson } from '../shared/room/schema.ts'
import { SPECIAL, STEP } from '../shared/world/rules.ts'
import { type DoorOffer, enterRoom, goThrough, isLastRoom, type Run, type Spoils, spoilsOf, takeUpgrade } from '../shared/world/run.ts'
import type { GameEvent, World } from '../shared/world/state.ts'
import { type RewardKind, statsOf, type UpgradeId } from '../shared/world/upgrades.ts'
import { doorReached, stepWorld } from '../shared/world/world.ts'
import type { Speaker } from '../sound/speaker.ts'
import { Controls } from './controls.ts'
import { forgetRun, saveRun } from './save.ts'
import { Stage } from './stage.ts'

const LONGEST_FRAME = 0.1
const LEAVE_SECONDS = 0.35
// Time enough to see the last enemy fall.
const SPOILS_SECONDS = 0.9
const OVER_SECONDS = 1.8

export type Phase = 'fight' | 'choosing' | 'doors' | 'leaving' | 'won' | 'lost'

// All the interface shows, renewed only when something in it changes.
export interface View {
  phase: Phase
  paused: boolean
  depth: number
  wave: number
  waves: number
  health: number
  maxHealth: number
  boss: number | null
  dashes: number
  maxDashes: number
  // How much of the special has recharged, from 0 to 1.
  special: number
  choices: UpgradeId[]
  reward: RewardKind | null
  upgrades: UpgradeId[]
  time: number
  kills: number
}

export interface PlayOptions {
  run: Run
  rooms: readonly RoomJson[]
  speaker: Speaker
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
  private spoils: Spoils | null = null
  private phase: Phase = 'fight'
  // Since the phase began.
  private age = 0
  private offer: DoorOffer | null = null
  // When the fight ended, during the pause that follows.
  private endedAt: number | null = null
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
    if (this.phase === 'won' || this.phase === 'lost') return
    this.paused = paused
    this.controls.release()
    this.publish()
  }

  choose(id: UpgradeId): void {
    if (this.phase !== 'choosing') return
    takeUpgrade(this.world, 0, id)
    this.options.speaker.play('upgrade')
    this.openDoors()
  }

  private enter(): void {
    const { rooms, isTrial } = this.options
    this.room = compileRoom(rooms.find(({ id }) => id === this.run.rooms.at(-1))!)
    this.world = enterRoom(this.run, this.room)
    this.spoils = null
    this.offer = null
    this.stage.enter(this.room, this.world)
    if (!isTrial) saveRun(this.run)
    this.go('fight')
  }

  private go(phase: Phase): void {
    this.phase = phase
    this.age = 0
    if (phase === 'choosing') this.controls.release()
    this.publish()
  }

  private readonly tick = (now: number): void => {
    this.frame = requestAnimationFrame(this.tick)
    const frame = this.last === null ? STEP : (now - this.last) / 1000
    this.last = now
    const seconds = Math.min(LONGEST_FRAME, frame)
    const isStill = this.paused || this.phase === 'choosing'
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
    const intent = this.controls.intent(world.heroes[0]!, (pointer) => this.stage.groundAt(pointer))
    stepWorld(world, this.room, [intent])
    this.stage.tell(world.events)
    this.options.speaker.tell(world.events)
    for (const event of world.events) this.frozen = Math.max(this.frozen, freezeOf(event))
  }

  private followPhase(): void {
    const { world, phase, age } = this
    if (phase === 'leaving') return age >= LEAVE_SECONDS ? this.leave() : undefined
    if (world.phase === 'lost' && phase === 'fight') return this.afterwards(OVER_SECONDS, () => this.finish('lost'))
    if (world.phase === 'cleared' && phase === 'fight') {
      if (this.options.isTrial || isLastRoom(this.run)) return this.afterwards(OVER_SECONDS, () => this.finish('won'))
      return this.afterwards(SPOILS_SECONDS, () => this.reward())
    }
    if (phase !== 'doors') return
    const door = doorReached(world, this.room)
    const offer = door === null ? null : (this.spoils?.offers[door] ?? null)
    if (!offer) return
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

  private finish(phase: 'won' | 'lost'): void {
    if (!this.options.isTrial) forgetRun()
    this.options.speaker.play(phase)
    this.go(phase)
  }

  private reward(): void {
    this.spoils = spoilsOf(this.run, this.world)
    if (this.spoils.choices?.length) return this.go('choosing')
    this.options.speaker.play('upgrade')
    this.openDoors()
  }

  private openDoors(): void {
    this.stage.openDoors(this.spoils!.offers)
    this.go('doors')
  }

  private leave(): void {
    this.run = goThrough(this.run, this.world, this.offer!, this.options.rooms)
    this.enter()
  }

  private publish(): void {
    const next = this.look()
    if (this.shown && JSON.stringify(next) === JSON.stringify(this.shown)) return
    this.shown = next
    for (const listener of this.listeners) listener()
  }

  private look(): View {
    const { world, run, phase, paused, spoils } = this
    const hero = world.heroes[0]!
    const stats = statsOf(hero.upgrades)
    const boss = world.enemies.find(({ kind }) => kind === 'boss')
    return {
      phase,
      paused,
      depth: run.depth,
      wave: world.waves,
      waves: world.fight.waves.length,
      health: Math.ceil(hero.health),
      maxHealth: stats.maxHealth,
      boss: boss ? Math.max(0, Math.round((boss.health / boss.maxHealth) * 200) / 200) : null,
      dashes: hero.dashes,
      maxDashes: stats.dashes,
      special: Math.round((1 - hero.specialRecharge / (SPECIAL.recharge * stats.recharge)) * 50) / 50,
      choices: phase === 'choosing' ? (spoils?.choices ?? []) : [],
      reward: run.reward,
      upgrades: hero.upgrades.slice(),
      time: Math.floor(run.time + world.time),
      kills: run.kills + world.kills,
    }
  }

  dispose(): void {
    cancelAnimationFrame(this.frame)
    this.listening.abort()
    this.controls.dispose()
    this.stage.dispose()
  }
}

// A blow that matters holds the world still for an instant.
const freezeOf = (event: GameEvent): number => {
  if (event.type === 'enemy-hit') return event.strong ? 0.06 : 0.025
  if (event.type === 'hero-hit') return 0.08
  if (event.type === 'enemy-died' && event.kind === 'boss') return 0.35
  return 0
}
