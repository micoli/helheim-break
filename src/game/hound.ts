import * as THREE from 'three'
import { CHAIN, FRONT_LEG, HIND_LEG, HOUND_BONES } from './houndBones.ts'
import type { Anatomy, Motion, Pose } from './motion.ts'

export type HoundStance =
  // At rest, walking or running.
  | 'prowl'
  // Head low, out of breath: the time to strike.
  | 'pant'
  // Coiled before a bite, a leap, a rush or a howl, or before the chain flies.
  | 'snarl'
  | 'crouch'
  | 'scrape'
  | 'inhale'
  | 'coil'
  | 'bite'
  | 'leap'
  | 'land'
  | 'gallop'
  | 'howl'
  | 'roar'
  // Turned by the figure itself, as for people.
  | 'spin'
  | 'stagger'
  | 'down'

const SIDES = ['left', 'right'] as const
const LEGS = ['front-left', 'front-right', 'hind-left', 'hind-right'] as const
type Leg = (typeof LEGS)[number]
type Joint =
  | 'chest'
  | 'embers'
  | 'neck'
  | 'head'
  | 'jaw'
  | 'tail'
  | 'tail-tip'
  | `chain-${number}`
  | `${Leg}-${'upper' | 'lower' | 'paw'}`
  | `hind-${(typeof SIDES)[number]}-hock`

const LINKS = Array.from({ length: CHAIN.links }, (_, i) => `chain-${i + 1}` as const)
const JOINTS: Joint[] = [
  'chest',
  'embers',
  'neck',
  'head',
  'jaw',
  'tail',
  'tail-tip',
  ...LINKS,
  ...LEGS.flatMap((leg) => (['upper', 'lower', 'paw'] as const).map((part) => `${leg}-${part}` as const)),
  ...SIDES.map((side) => `hind-${side}-hock` as const),
]

const { sin, cos, PI, max, atan2, acos } = Math
const { clamp, lerp, smoothstep } = THREE.MathUtils
const HIP = HOUND_BONES.chest[1]
const DOWN = new THREE.Vector3(0, -1, 0)
// The head being where he fights, he turns around his shoulders rather than his belly.
const SET_BACK = 0.3
const LINK_HEIGHT = 0.06
// How far behind its paw a hind ankle stays.
const HOCK_LEAN = 0.45

const turned = (x: number, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'))
const between = ([ax, ay, az]: readonly number[], [bx, by, bz]: readonly number[]) => new THREE.Vector3(bx! - ax!, by! - ay!, bz! - az!)

interface Foot {
  // From where it naturally stands.
  ahead: number
  lift: number
  apart: number
}

type Way = (link: number) => THREE.Vector3

class Draft implements Pose<Joint> {
  joints = Object.fromEntries(JOINTS.map((joint) => [joint, new THREE.Quaternion()])) as Pose<Joint>['joints']
  height: number = HIP
  pitch = 0
  roll = 0
  ahead = 0
  private chestPitch = 0
  private readonly feet = Object.fromEntries(LEGS.map((leg) => [leg, { ahead: 0, lift: 0, apart: 0 }])) as Record<Leg, Foot>
  // Left out, the chain hangs from the collar, then trails on the ground.
  private flung: Way | null = null

  turn(joint: Joint, x: number, y = 0, z = 0): this {
    this.joints[joint] = turned(x, y, z)
    return this
  }

  // Positive bows it.
  body(height: number, pitch: number, chest = 0, yaw = 0): this {
    this.height = height
    this.pitch = pitch
    this.chestPitch = chest
    return this.turn('chest', chest, yaw)
  }

  // Positive bows them.
  neck(x: number, y = 0, z = 0): this {
    return this.turn('neck', x, y, z)
  }
  head(x: number, y = 0, z = 0): this {
    return this.turn('head', x, y, z)
  }

  // From closed to wide open.
  jaw(open: number): this {
    return this.turn('jaw', open * 0.75)
  }

  // Positive lifts it.
  tail(lift: number, yaw = 0): this {
    return this.turn('tail', lift, yaw).turn('tail-tip', lift * 0.6, yaw * 0.8)
  }

  foot(leg: Leg, ahead: number, lift = 0, apart = 0): this {
    this.feet[leg] = { ahead, lift, apart }
    return this
  }

  fronts(ahead: number, lift = 0, apart = 0): this {
    return this.foot('front-left', ahead, lift, apart).foot('front-right', ahead, lift, apart)
  }

  hinds(ahead: number, lift = 0, apart = 0): this {
    return this.foot('hind-left', ahead, lift, apart).foot('hind-right', ahead, lift, apart)
  }

  fling(way: Way): this {
    this.flung = way
    return this
  }

  finish({ fierce, phase, time, gait }: Motion): this {
    this.ahead -= SET_BACK
    this.turn('embers', 0, 0, fierce ? sin(time * 23) * 0.05 : PI)
    for (const leg of LEGS) this.plant(leg)
    this.hang(gait === 'still' ? time * 0.6 : phase, gait !== 'still')
    return this
  }

  // Bends a leg so that its paw gets where it was told, whatever the trunk does.
  private plant(leg: Leg): void {
    const isFront = leg.startsWith('front')
    const { upper, lower, paw } = isFront ? FRONT_LEG : HIND_LEG
    const [, up, along] = isFront ? HOUND_BONES.front : HOUND_BONES.hind
    const lean = this.pitch + (isFront ? this.chestPitch : 0)
    const [rise, reach] = [up - HIP, along]
    const top = { up: this.height + rise * cos(lean) - reach * sin(lean), ahead: reach * cos(lean) + rise * sin(lean) }
    const { ahead, lift, apart } = this.feet[leg]
    let end = { up: paw + lift, ahead: along + ahead }
    // The hock keeps its slant, and the two bones above it reach for its top.
    if (!isFront) end = { up: end.up + HIND_LEG.hock * cos(HOCK_LEAN), ahead: end.ahead - HIND_LEG.hock * sin(HOCK_LEAN) }
    const [fall, gap] = [top.up - end.up, end.ahead - top.ahead]
    const length = clamp(Math.hypot(fall, gap), 0.1, upper + lower - 0.002)
    const spread = acos((upper ** 2 + length ** 2 - lower ** 2) / (2 * upper * length))
    // Elbows point back, knees point ahead.
    const thigh = atan2(gap, fall) + (isFront ? -spread : spread)
    const towards = atan2(gap, fall)
    const [x, y] = [cos(towards) * length - cos(thigh) * upper, sin(towards) * length - sin(thigh) * upper]
    const shin = atan2(y, x)
    const outwards = leg.endsWith('left') ? 1 : -1
    this.turn(`${leg}-upper`, -thigh - lean, 0, outwards * apart)
    this.turn(`${leg}-lower`, thigh - shin)
    if (isFront) {
      this.turn(`${leg}-paw`, shin)
      return
    }
    this.turn(`${leg}-hock` as Joint, shin - HOCK_LEAN).turn(`${leg}-paw`, HOCK_LEAN)
  }

  private hang(sway: number, isDragged: boolean): void {
    const { chest, neck, chain } = HOUND_BONES
    const trunk = turned(this.pitch).multiply(this.joints.chest)
    const holder = trunk.clone().multiply(this.joints.neck)
    const at = between(chest, neck).applyQuaternion(trunk).add(between(neck, chain).applyQuaternion(holder))
    let height = this.height + at.y
    LINKS.forEach((link, i) => {
      const way = this.flung?.(i) ?? this.trailing(i, height, sway, isDragged)
      const turn = new THREE.Quaternion().setFromUnitVectors(DOWN, way.normalize())
      this.joints[link] = holder.clone().invert().multiply(turn)
      holder.copy(turn)
      height += way.y * CHAIN.length
    })
  }

  private trailing(link: number, height: number, sway: number, isDragged: boolean): THREE.Vector3 {
    const fall = clamp((height - LINK_HEIGHT) / CHAIN.length, -1, 0.97)
    const flat = Math.sqrt(1 - fall * fall)
    // Out from between the paws, then back along the flank.
    const angle = lerp(isDragged ? 1.7 : 0.9, 2.9, link / (CHAIN.links - 1)) + sin(sway + link * 1.4) * 0.14
    return new THREE.Vector3(sin(angle) * flat, -fall, cos(angle) * flat)
  }
}

type HoundMotion = Motion<HoundStance>

const walk = (draft: Draft, { phase }: HoundMotion): Draft => {
  const steps = { 'hind-left': 0, 'front-left': PI / 2, 'hind-right': PI, 'front-right': PI * 1.5 }
  for (const leg of LEGS) {
    const own = phase + steps[leg]
    draft.foot(leg, cos(own) * 0.3, max(0, -sin(own)) * 0.16)
  }
  const roll = sin(phase) * 0.05
  return draft
    .body(0.97 + cos(phase * 2) * 0.012, 0, 0.03, roll)
    .neck(0.28 + sin(phase * 2) * 0.04, -roll)
    .head(-0.18, -roll)
    .jaw(0.12)
    .tail(0.05, sin(phase) * 0.2)
}

// Both hind legs push, then both front legs catch, the back bending and stretching in between.
const run = (draft: Draft, { phase, fierce }: HoundMotion): Draft => {
  const steps = { 'hind-left': 0, 'hind-right': 0.5, 'front-left': PI + 0.2, 'front-right': PI + 0.75 }
  for (const leg of LEGS) {
    const own = phase + steps[leg]
    draft.foot(leg, cos(own) * 0.55, max(0, -sin(own)) * 0.34)
  }
  const rock = sin(phase + 0.4)
  return draft
    .body(0.93 + cos(phase * 2) * 0.05, rock * 0.1, -rock * 0.16)
    .neck(0.45 + rock * 0.1)
    .head(-0.42 - rock * 0.06)
    .jaw(fierce ? 0.55 : 0.3)
    .tail(0.75 + rock * 0.2, sin(phase) * 0.1)
}

const stand = (draft: Draft, { time, fierce }: HoundMotion): Draft => {
  const breath = sin(time * (fierce ? 5 : 2)) * 0.015
  return draft
    .body(0.97 + breath, 0, fierce ? 0.08 : 0)
    .neck(fierce ? 0.5 : 0.18 - breath * 2, sin(time * 0.6) * 0.12)
    .head(fierce ? -0.35 : -0.08, sin(time * 0.6 + 0.5) * 0.18)
    .jaw(fierce ? 0.35 + breath * 4 : 0.08)
    .tail(fierce ? 0.5 : 0.05, sin(time * 1.3) * 0.18)
    .foot('hind-left', -0.1)
    .foot('hind-right', 0.06)
    .foot('front-right', 0.08)
}

// A gesture draws back, whips through, then holds.
const whip = (progress: number) => smoothstep(progress, 0.2, 0.5)
const shiver = (time: number, strength: number) => sin(time * 55) * 0.02 * strength

const POSES: Record<HoundStance, (draft: Draft, motion: HoundMotion) => Draft> = {
  prowl: (draft, motion) => (motion.gait === 'still' ? stand : motion.gait === 'walk' ? walk : run)(draft, motion),
  pant: (draft, { time }) => {
    const breath = sin(time * 9)
    return draft
      .body(0.87 + breath * 0.02, 0, 0.12)
      .neck(0.75 + breath * 0.05)
      .head(-0.25)
      .jaw(0.6 + breath * 0.1)
      .tail(-0.15)
      .fronts(0.08, 0, 0.1)
      .hinds(0.05, 0, 0.08)
  },
  snarl: (draft, { time, progress }) => {
    draft.ahead = -0.3 * progress
    return draft
      .body(0.9, 0, 0.1 * progress)
      .neck(-0.3 * progress + shiver(time, progress), 0.35 * progress)
      .head(-0.1, -0.3 * progress, 0.25 * progress)
      .jaw(0.25 + 0.75 * progress)
      .tail(0.7)
      .fronts(0.3 * progress)
      .hinds(0.25 * progress)
  },
  bite: (draft, { progress }) => {
    const snap = whip(progress)
    draft.ahead = lerp(-0.2, 0.55, snap)
    return draft
      .body(0.88, 0.08 * snap, 0.12 * snap)
      .neck(lerp(-0.25, 0.42, snap), lerp(0.3, -0.12, snap))
      .head(-0.3, 0, lerp(0.25, -0.2, snap))
      .jaw(1 - smoothstep(progress, 0.38, 0.5))
      .tail(0.9)
      .fronts(-0.1)
      .hinds(-0.45)
  },
  crouch: (draft, { time, progress }) => {
    draft.ahead = -0.22 * progress
    return draft
      .body(lerp(0.95, 0.6, progress), -0.06, 0.14 * progress)
      .neck(0.35 + shiver(time, progress))
      .head(-0.4)
      .jaw(0.3)
      .tail(0.35, sin(time * 22) * 0.25 * progress)
      .fronts(0.35 * progress, 0, 0.12)
      .hinds(0.35 * progress, 0, 0.1)
  },
  leap: (draft, { progress }) => {
    const rise = 4 * progress * (1 - progress)
    draft.body(0.8 + rise * 1.15, lerp(-0.5, 0.45, progress), 0)
    const reach = smoothstep(progress, 0, 0.35)
    const lift = draft.height - 0.85
    return draft
      .neck(0.1)
      .head(lerp(0.1, -0.5, progress))
      .jaw(0.9)
      .tail(0.9)
      .fronts(0.55 * reach, max(0, lift + 0.32 - progress * 0.45))
      .hinds(lerp(-0.6, 0.25, progress), max(0, lift + lerp(-0.1, 0.1, progress)))
      .fling((link) => new THREE.Vector3(0.15 * link - 0.2, -0.45 - 0.1 * link, -1))
  },
  land: (draft, { progress }) => {
    const settled = smoothstep(progress, 0.3, 1)
    return draft
      .body(lerp(0.55, 0.85, settled), 0.06, lerp(0.18, 0.08, settled))
      .neck(lerp(0.7, 0.45, settled))
      .head(-0.55)
      .jaw(0.8)
      .tail(lerp(1.1, 0.3, settled))
      .fronts(0.25, 0, 0.3)
      .hinds(0.2, 0, 0.2)
  },
  // Pawing at the ground, the head down.
  scrape: (draft, { time, progress }) => {
    draft.ahead = -0.25 * progress
    const paw = time * 13
    return draft
      .body(0.84, 0, 0.2 * progress)
      .neck(0.72 * progress)
      .head(-0.55 * progress)
      .jaw(0.25)
      .tail(0.8, sin(time * 14) * 0.12)
      .fronts(0.25)
      .hinds(-0.12, 0, 0.1)
      .foot('front-right', 0.15 + cos(paw) * 0.22, max(0, -sin(paw)) * 0.2)
  },
  gallop: (draft, motion) => run(draft, motion).neck(0.7).head(-0.6).jaw(0.75),
  // Sits down, and fills his chest.
  inhale: (draft, { progress, time }) =>
    draft
      .body(lerp(0.97, 0.78, progress), -0.42 * progress, -0.1 * progress)
      .neck(lerp(0.2, 0.75, progress) + shiver(time, progress))
      .head(0.35 * progress)
      .jaw(0.1)
      .tail(0.35 * progress)
      .hinds(0.3 * progress, 0, 0.12)
      .fronts(-0.12 * progress),
  howl: (draft, { time }) =>
    draft
      .body(0.78, -0.42, -0.14)
      .neck(-0.42 + shiver(time, 0.7))
      .head(-0.42, 0, shiver(time, 1))
      .jaw(0.85)
      .tail(0.35)
      .hinds(0.3, 0, 0.12)
      .fronts(-0.12),
  roar: (draft, { time }) => {
    const sway = sin(time * 11) * 0.2
    return draft
      .body(0.84, -0.05, 0.05)
      .neck(-0.05, sway)
      .head(-0.15 + shiver(time, 1.5), sway * 0.6, sway * 0.6)
      .jaw(1)
      .tail(1.1)
      .fronts(0.18, 0, 0.35)
      .hinds(-0.15, 0, 0.25)
      .fling((link) => new THREE.Vector3(0.9, -0.75 + 0.3 * link, sway * 2 - 0.2))
  },
  coil: (draft, { time, progress }) =>
    draft
      .body(0.82, 0, 0.12, -0.42 * progress)
      .neck(0.55, -0.6 * progress + shiver(time, progress))
      .head(-0.25, -0.35 * progress)
      .jaw(0.3)
      .tail(0.5, -0.8 * progress)
      .fronts(0.12, 0, 0.25)
      .hinds(0.1, 0, 0.2),
  spin: (draft) =>
    draft
      .body(0.84, 0, 0, 0.25)
      .neck(0.1, 0.3)
      .head(-0.1, 0.1, 0.3)
      .jaw(0.7)
      .tail(0.8, 0.5)
      .fronts(0.05, 0.05, 0.3)
      .hinds(0.05, 0, 0.25)
      .fling((link) => new THREE.Vector3(-0.12 * link, -0.14, 1)),
  stagger: (draft, { time }) => {
    const sway = sin(time * 6)
    return draft
      .body(0.76 + sway * 0.02, 0.05, 0.14, sway * 0.12)
      .neck(0.8, sway * 0.35)
      .head(0.1, sway * 0.2, sin(time * 6 + 1) * 0.4)
      .jaw(0.45)
      .tail(-0.25, sway * 0.2)
      .foot('front-left', 0.3, 0, 0.45)
      .foot('front-right', -0.05, 0, 0.5)
      .foot('hind-left', -0.2, 0, 0.35)
      .foot('hind-right', 0.25, 0, 0.35)
  },
  // Fallen on his belly, the legs sprawled and the head on the ground.
  down: (draft) =>
    draft
      .body(0.4, 0.04, 0.02, 0.12)
      .neck(0.95, 0.35)
      .head(-0.72, 0.25, 0.5)
      .jaw(0.4)
      .tail(-0.12, 0.4)
      .foot('front-left', 0.42, 0, 0.7)
      .foot('front-right', 0.3, 0, 0.9)
      .foot('hind-left', -0.5, 0, 0.9)
      .foot('hind-right', 0.15, 0, 0.9),
}

export const HOUND: Anatomy = {
  joints: JOINTS,
  hip: HIP,
  pace: { still: 0, walk: 5.2, run: 2.3 },
  shadow: { width: 0.85, length: 1.5 },
  poseOf: (motion: Motion) => POSES[motion.stance as HoundStance](new Draft(), motion as HoundMotion).finish(motion),
}
