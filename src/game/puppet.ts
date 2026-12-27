import * as THREE from 'three'
import type { Point } from '../shared/geometry/polygon.ts'
import { speedOf } from '../shared/world/bosses.ts'
import { warningOf } from '../shared/world/enemy.ts'
import { type MoveName, moveOf, RAGE } from '../shared/world/rules.ts'
import type { Enemy } from '../shared/world/state.ts'
import { Body, type Shadow } from './body.ts'
import type { Foe } from './foe.ts'
import { GESTURES, type Gesture, type Gestures, type PuppetName, RAGES } from './gestures.ts'
import { loadModel } from './models.ts'

const BLEND_SECONDS = 0.1
const FALL_SECONDS = 0.4
// Lying down, once to scale.
const LYING = 0.22
const LEAN = { braced: -0.14, charging: 0.38, staggered: -0.3 }
const LEAN_RATE = 14
// Those who teleport fade out, then back in.
const GONE = 0.2
const BACK_SECONDS = 0.25
// How deep a body goes before its shadow is gone.
const BURIED = -0.8

const { clamp } = THREE.MathUtils

interface Beat {
  clip: string
  // From 0 to 1, or null for what goes on by itself.
  progress: ((duration: number) => number) | null
  lean: number
}

const during = (clip: string, progress: (duration: number) => number): Beat => ({ clip, progress, lean: 0 })
const going = (clip: string, lean = 0): Beat => ({ clip, progress: null, lean })

// Seconds since the blow landed. A charge keeps its pose until it is over.
const sinceLanded = ({ state, age, move }: Enemy): number => {
  const { charge, lasts } = moveOf(move!)
  if (state === 'striking') return charge ? 0 : age
  return charge ? age : lasts + age
}

const beatOfGesture = (enemy: Enemy, { clip, hit, after }: Gesture): Beat => {
  if (enemy.state === 'warning') return during(clip, () => hit * Math.min(1, enemy.age / warningOf(enemy)))
  const since = sinceLanded(enemy)
  return after ? during(after, (duration) => since / duration) : during(clip, (duration) => hit + since / duration)
}

const beatOf = (enemy: Enemy, gestures: Gestures): Beat => {
  const { state, age, move, moving, boss } = enemy
  const rest = going(moving ? 'move' : 'idle')
  if (state === 'stunned') return going('idle', LEAN.staggered)
  if (state === 'raging') return during((boss && RAGES[boss]) ?? 'idle', () => age / RAGE.seconds)
  if (!move) return rest
  const gesture = gestures[move]
  if (gesture) return beatOfGesture(enemy, gesture)
  if (state === 'warning') return going('move', LEAN.braced)
  return state === 'striking' ? going('move', LEAN.charging) : rest
}

// Their clip takes them away already.
const HIDDEN: ReadonlySet<MoveName> = new Set(['dive'])

const opacityOf = ({ state, age, move }: Enemy): number => {
  if (!move || !moveOf(move).blink || HIDDEN.has(move)) return 1
  if (state === 'warning') return 1 - (1 - GONE) * clamp((age / moveOf(move).warning) * 2 - 0.4, 0, 1)
  return state === 'striking' ? GONE : clamp(GONE + age / BACK_SECONDS, 0, 1)
}

// Animated by the clips of its model.
export class Puppet extends Body implements Foe {
  private readonly gestures: Gestures
  private mixer: THREE.AnimationMixer | null = null
  private readonly actions = new Map<string, THREE.AnimationAction>()
  private body: THREE.Object3D | null = null
  // The clip shown, how far into it, and since when.
  private shown = { clip: 'idle', time: Math.random(), age: BLEND_SECONDS }
  private left: string | null = null
  private lean = 0
  private fallen = 0
  // Goes back into the ground instead of lying on it.
  private readonly sinks: boolean

  constructor(model: PuppetName, scale: number, shadow: Shadow, sinks = false) {
    super(scale, shadow)
    this.gestures = GESTURES[model]
    this.sinks = sinks
    void loadModel(model).then((shared) => {
      if (this.isDisposed) return
      const body = shared.clone()
      this.paint(body)
      this.posture.add(body)
      this.body = body
      this.mixer = new THREE.AnimationMixer(body)
      for (const clip of shared.animations) this.actions.set(clip.name, this.mixer.clipAction(clip))
    })
  }

  act(enemy: Enemy, at: Point, _time: number, seconds: number, sunk: number): void {
    const gap = this.place(at, enemy.facing, seconds)
    const beat = beatOf(enemy, this.gestures)
    const pace = beat.clip === 'move' && seconds ? clamp(gap / seconds / speedOf(enemy), 0.5, 2.5) : 1
    this.show(beat, seconds, pace)
    this.lean += (beat.lean - this.lean) * Math.min(1, seconds * LEAN_RATE)
    this.body?.rotation.set(this.lean, 0, 0)
    this.sink(sunk)
    if (this.isBuried) this.blob.visible = false
    this.fade(opacityOf(enemy))
    this.glow(seconds)
  }

  fall(at: Point, facing: number, _time: number, seconds: number): void {
    this.place(at, facing, seconds)
    this.fallen += seconds
    const share = Math.min(1, this.fallen / FALL_SECONDS) ** 2
    if (this.sinks) this.sink(this.fallen * 3)
    else {
      this.body?.rotation.set(this.lean + (Math.PI / 2 - this.lean) * share, 0, 0)
      this.body?.position.set(0, LYING * share, 0)
    }
    this.glow(seconds)
  }

  private get isBuried(): boolean {
    return (this.body?.children[0]?.position.y ?? 0) < BURIED
  }

  private show({ clip, progress }: Beat, seconds: number, pace: number): void {
    const action = this.actions.get(clip)
    if (!this.mixer || !action) return
    const { duration } = action.getClip()
    const share = progress?.(duration)
    // Done with its gesture, it stands ready again.
    if (share !== undefined && share >= 1 && clip !== 'dive') return this.show(going('idle'), seconds, 1)
    if (clip !== this.shown.clip) {
      this.left = this.shown.clip
      this.shown = { clip, time: 0, age: 0 }
    }
    this.shown.age += seconds
    this.shown.time = share === undefined ? (this.shown.time + seconds * pace) % duration : Math.min(0.999, share) * duration
    const weight = Math.min(1, this.shown.age / BLEND_SECONDS)
    for (const [name, each] of this.actions) this.weigh(each, name === clip ? weight : name === this.left ? 1 - weight : 0)
    action.time = this.shown.time
    this.mixer.update(0)
  }

  private weigh(action: THREE.AnimationAction, weight: number): void {
    if (!weight) return void action.stop()
    action.play()
    action.setEffectiveWeight(weight)
  }

  override dispose(): void {
    this.mixer?.stopAllAction()
    super.dispose()
  }
}
