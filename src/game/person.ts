import * as THREE from 'three'
import type { Anatomy, Motion, Pose } from './motion.ts'

export type PersonStance =
  | 'stand'
  // At rest or walking, the weapon ready.
  | 'fight'
  | 'aim'
  // Coiled before a blow.
  | 'wind'
  // From one side to the other, then downwards.
  | 'slash'
  | 'smash'
  // Straight ahead, with both hands.
  | 'thrust'
  // Drawn, then let go.
  | 'shoot'
  | 'spin'
  | 'dash'
  | 'charge'
  | 'stagger'
  | 'down'

type Side = 'left' | 'right'
type Joint = 'torso' | 'head' | `${'arm' | 'forearm' | 'leg' | 'shin' | 'foot'}-${Side}`

type Angles = readonly [number, number, number]

type PersonMotion = Motion<PersonStance>
type PersonPose = Pose<Joint>

// Lengths of `tools/props/person.ts`.
const HIP = 0.86
const THIGH = 0.39
const SHIN = 0.38
const SOLE = 0.09
const UPPER_ARM = 0.28
const FOREARM = 0.31
// Where the right one closes, from the elbow.
export const HAND = new THREE.Vector3(0, -0.32, 0.01)
const SHOULDER = { x: 0.222, y: 0.46 }

const JOINTS: Joint[] = [
  'torso',
  'head',
  ...(['left', 'right'] as const).flatMap((side) =>
    (['arm', 'forearm', 'leg', 'shin', 'foot'] as const).map((part) => `${part}-${side}` as const),
  ),
]

const { sin, cos, max, PI } = Math
const { clamp, lerp, smoothstep } = THREE.MathUtils
const FRONT = new THREE.Vector3(0, 0, 1)
// Left is on +x for who looks to +z.
const signOf = (side: Side) => (side === 'left' ? 1 : -1)
const turned = ([x, y, z]: Angles) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'))
const at = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

// Bends an arm so that its hand gets to a point given from the waist, the elbow swung outwards by `out`.
const reach = (side: Side, point: THREE.Vector3, out = 0.4) => {
  const gap = point.clone().sub(at(signOf(side) * SHOULDER.x, SHOULDER.y, 0))
  const length = clamp(gap.length(), 0.12, UPPER_ARM + FOREARM - 0.002)
  const bend = PI - Math.acos((UPPER_ARM ** 2 + FOREARM ** 2 - length ** 2) / (2 * UPPER_ARM * FOREARM))
  const hand = at(0, -UPPER_ARM - FOREARM * cos(bend), FOREARM * sin(bend)).normalize()
  const towards = gap.normalize()
  const arm = new THREE.Quaternion().setFromAxisAngle(towards, -signOf(side) * out)
  arm.multiply(new THREE.Quaternion().setFromUnitVectors(hand, towards))
  return { arm, forearm: turned([-bend, 0, 0]) }
}

// Also used by `tools/props` to write the clips of the models.
export class Draft implements PersonPose {
  joints = Object.fromEntries(JOINTS.map((joint) => [joint, new THREE.Quaternion()])) as PersonPose['joints']
  height = HIP
  pitch = 0
  roll = 0
  ahead = 0
  held = { grip: at(0, 0, 0), turn: new THREE.Quaternion() }
  private readonly bends = { left: [0, 0], right: [0, 0] }

  turn(joint: Joint, x: number, y = 0, z = 0): this {
    this.joints[joint] = turned([x, y, z])
    return this
  }

  // A thigh lifts to the front, a knee bends to the back, and the sole stays level unless told otherwise.
  leg(side: Side, thigh: number, knee: number, { heel = 0, apart = 0.03 } = {}): this {
    this.bends[side] = [thigh, knee]
    return this.turn(`leg-${side}`, -thigh, 0, signOf(side) * apart)
      .turn(`shin-${side}`, knee)
      .turn(`foot-${side}`, thigh - knee + heel)
  }

  // Lowers the hips until the lowest foot, or the lowest knee, is on the ground. `blur` rounds the moment the weight changes legs.
  settle(lift = 0, blur = 0): this {
    const [left, right] = Object.values(this.bends).map(([thigh, knee]) => {
      const bent = THIGH * cos(thigh!)
      return max(bent + 0.07, bent + SHIN * cos(thigh! - knee!) + SOLE)
    }) as [number, number]
    this.height = (left + right + Math.hypot(left - right, blur)) / 2 + lift
    return this
  }

  hand(side: Side, x: number, y: number, z: number, out?: number): this {
    const { arm, forearm } = reach(side, at(x, y, z), out)
    this.joints[`arm-${side}`] = arm
    this.joints[`forearm-${side}`] = forearm
    return this
  }

  arm(side: Side, forward: number, bend: number, apart = 0.08): this {
    return this.turn(`arm-${side}`, -forward, 0, signOf(side) * apart).turn(`forearm-${side}`, -bend)
  }

  // Both hands on the rifle.
  hold(grip: Angles, towards: Angles, out = 0.5): this {
    const [x, y, z] = grip
    const barrel = at(...towards).normalize()
    this.held = { grip: at(x, y, z), turn: new THREE.Quaternion().setFromUnitVectors(FRONT, barrel) }
    const fore = at(x, y, z).addScaledVector(barrel, 0.27)
    return this.hand('right', x, y - 0.04, z - 0.02, out).hand('left', fore.x, fore.y - 0.02, fore.z, 0.2)
  }

  // The left hand on the grip of a bow kept upright, the right one on its string, drawn from 0 to 1.
  bend(grip: Angles, towards: Angles, drawn: number): this {
    const [x, y, z] = grip
    const ahead = at(...towards).normalize()
    this.held = { grip: at(x, y, z), turn: new THREE.Quaternion().setFromUnitVectors(FRONT, ahead) }
    const string = at(x, y, z).addScaledVector(ahead, -STRING - drawn * 0.16)
    return this.hand('left', x, y, z, 0.3).hand('right', string.x, string.y, string.z, 0.9)
  }

  // Both hands on the shaft of an axe, the left one nearer to its end. `edge` is where the blade faces.
  wield(grip: Angles, shaft: Angles, edge: Angles, apart = APART): this {
    const along = at(...shaft).normalize()
    const side = at(...edge)
      .cross(along)
      .normalize()
    const turn = new THREE.Matrix4().makeBasis(side, along.clone().cross(side), along)
    const right = at(...grip)
    const left = right.clone().addScaledVector(along, -apart)
    this.held = { grip: right, turn: new THREE.Quaternion().setFromRotationMatrix(turn) }
    return this.hand('right', right.x, right.y, right.z, 0.6).hand('left', left.x, left.y, left.z, 0.5)
  }
}

// How far behind the grip of a bow its string is.
const STRING = 0.12
// How far apart the hands are on the shaft of an axe, at most.
const APART = 0.4

const GAITS = {
  walk: { swing: 0.42, lift: 0.75, knee: 0.1, lean: 0.05, arms: 0.45, bend: 0.25, twist: 0.08, hips: 0.07 },
  run: { swing: 0.8, lift: 1.5, knee: 0.3, lean: 0.24, arms: 0.85, bend: 1.45, twist: 0.16, hips: 0.11 },
}
const WEIGHT_BLUR = 0.03
const SOFT = { crouch: 0.32, lean: 0.17 }

const step = (draft: Draft, { gait, phase, time, soft }: PersonMotion): Draft => {
  const crouch = soft ? SOFT.crouch : 0
  if (gait === 'still') {
    const breath = sin(time * 1.7) * 0.014
    const bent = crouch * 0.6
    // The weight goes from one leg to the other, and the knee without it gives way.
    const sway = Math.tanh(sin(time * 0.4) * 3)
    const [left, right] = [(1 - sway) / 2, (1 + sway) / 2]
    draft
      .leg('left', bent + 0.03 + left * 0.1, bent * 2 + 0.02 + left * 0.2, { apart: 0.09 })
      .leg('right', bent - 0.05 + right * 0.1, bent * 2 + 0.02 + right * 0.2, { apart: 0.09 })
    return draft
      .turn('torso', breath + (soft ? 0.1 : 0.01), 0, -sway * 0.025)
      .turn('head', -breath - (soft ? 0.08 : 0), sin(time * 0.45) * 0.3)
      .settle(0, WEIGHT_BLUR / 3)
  }
  const { swing, lift, knee, lean, twist, hips } = GAITS[gait]
  for (const side of ['left', 'right'] as const) {
    const own = phase + (side === 'left' ? 0 : PI)
    const passing = max(0, cos(own)) ** 2
    const pushing = max(0, -sin(own) - 0.3) ** 2 / 0.7
    const striking = max(0, sin(own) - 0.4) ** 2 * 0.8
    draft.leg(side, sin(own) * swing + crouch + lean * 0.4, knee + crouch * 1.6 + lift * passing, { heel: pushing * 0.7 - striking })
  }
  // The hip goes forward with its leg and the opposite shoulder with its arm, the head staying on the way ahead.
  const pelvis = -sin(phase) * hips
  const shoulders = sin(phase) * twist
  draft.roll = pelvis
  const bow = lean + (soft ? SOFT.lean : 0)
  return draft
    .turn('torso', bow, shoulders - pelvis, cos(phase) * 0.03)
    .turn('head', -bow * 0.8, -shoulders)
    .settle(gait === 'run' ? cos(phase) ** 2 * 0.07 : 0, WEIGHT_BLUR)
}

const swingArms = (draft: Draft, { gait, phase, time, soft }: PersonMotion): Draft => {
  if (gait === 'still') {
    const sway = sin(time * 1.7) * 0.02
    const bend = soft ? 0.55 : 0.18
    return draft.arm('left', 0.05 + sway, bend, 0.13).arm('right', 0.05 + sway, bend, 0.13)
  }
  const { arms, bend } = GAITS[gait]
  const more = soft ? 0.5 : 0
  // The elbow folds as the hand comes forward.
  for (const side of ['left', 'right'] as const) {
    const forward = -sin(phase) * signOf(side)
    draft.arm(side, forward * arms, bend + more + max(0, forward) ** 2 * 0.45)
  }
  return draft
}

// Feet apart, the left one ahead.
const lunge = (draft: Draft, depth = 1): Draft =>
  draft
    .leg('left', 0.35 + 0.35 * depth, 0.4 + 0.4 * depth)
    .leg('right', -0.2 - 0.25 * depth, 0.3 + 0.1 * depth, { heel: 0.5 })
    .settle()

// A gesture draws back, whips through, then holds.
const DRAWN = 0.22
const THROUGH = 0.5
const whip = (progress: number) => {
  if (progress < DRAWN) return 0
  return smoothstep(progress, DRAWN, THROUGH)
}

// With the second blade, from the other side.
const slashLeft = (draft: Draft, { progress }: PersonMotion): Draft => {
  const swing = whip(progress)
  const turn = lerp(1.75, -1.35, swing)
  return lunge(draft, 0.6 + swing * 0.4)
    .turn('torso', 0.22, turn * 0.4)
    .turn('head', -0.1, -turn * 0.35)
    .hand('left', sin(turn) * 0.5, lerp(0.42, 0.28, swing), 0.12 + max(0, cos(turn)) * 0.42, 0.7)
    .hand('right', -0.24, 0.25, 0.2 - swing * 0.25)
}

const slash = (draft: Draft, { progress, mirrored }: PersonMotion): Draft => {
  const swing = whip(progress)
  const turn = lerp(-1.75, 1.35, mirrored ? 1 - swing : swing)
  const height = lerp(0.42, 0.28, swing)
  return lunge(draft, 0.6 + swing * 0.4)
    .turn('torso', 0.22, turn * 0.4)
    .turn('head', -0.1, -turn * 0.35)
    .hand('right', sin(turn) * 0.5, height, 0.12 + max(0, cos(turn)) * 0.42, 0.7)
    .hand('left', 0.24, 0.25, 0.2 - swing * 0.25)
}

const smash = (draft: Draft, { progress }: PersonMotion): Draft => {
  const swing = whip(progress)
  return lunge(draft, 0.3 + swing)
    .turn('torso', lerp(-0.25, 0.5, swing), lerp(-0.3, 0.15, swing))
    .turn('head', lerp(0.1, -0.3, swing))
    .hand('right', lerp(-0.2, 0, swing), lerp(0.95, 0.08, swing), lerp(-0.12, 0.5, swing), 0.6)
    .hand('left', lerp(0, 0.06, swing), lerp(0.88, 0.12, swing), lerp(-0.05, 0.46, swing), 0.6)
}

const thrust = (draft: Draft, { progress }: PersonMotion): Draft => {
  // Back to the guard at the end, for the next one to start from there.
  const out = whip(progress) - smoothstep(progress, 0.65, 1) * 0.6
  const twist = lerp(-0.45, 0.3, out)
  return lunge(draft, 0.3 + out * 0.8)
    .turn('torso', lerp(0.05, 0.3, out), twist)
    .turn('head', -0.1, -twist * 0.8)
    .wield([lerp(-0.2, -0.08, out), lerp(0.26, 0.34, out), lerp(0.16, 0.5, out)], [sin(-twist), lerp(0, 0.1, out), cos(twist)], [0, 1, 0])
}

const POSES: Record<PersonStance, (draft: Draft, motion: PersonMotion) => Draft> = {
  stand: (draft, motion) => {
    step(draft, motion)
    return motion.armed === 'rifle' ? draft.hold([-0.13, 0.17, 0.2], [0.7, 0.5, 0.22]) : swingArms(draft, motion)
  },
  fight: (draft, motion) => {
    step(draft, motion)
    if (motion.armed === 'rifle') return draft.hold([-0.15, 0.26, 0.2], [0.18, -0.25, 1])
    const sway = motion.gait === 'still' ? sin(motion.time * 1.7) * 0.02 : sin(motion.phase) * 0.1
    return draft.hand('right', -0.3, 0.12 + sway, 0.2 - sway, 0.6).hand('left', 0.26, 0.18 - sway, 0.24 + sway)
  },
  aim: (draft, motion) => {
    step(draft, motion).turn('torso', 0.04).turn('head', 0.05, 0, -0.12)
    return draft.hold([-0.12, 0.5, 0.2], [0.02, 0, 1], 0.9)
  },
  wind: (draft, { time, progress }) => {
    const shiver = sin(time * 60) * 0.012 * progress
    return lunge(draft, 0.35)
      .turn('torso', 0.05, -0.55 * progress)
      .turn('head', 0, 0.45 * progress)
      .hand('right', -0.42 + shiver, 0.62 + 0.15 * progress, -0.12, 0.9)
      .hand('left', 0.16, 0.36, 0.36)
  },
  slash,
  smash,
  thrust,
  // Without a bow, thrown from the shoulder.
  shoot: (draft, { progress }) => {
    const swing = whip(progress)
    return lunge(draft, 0.4 + swing * 0.5)
      .turn('torso', 0.15, lerp(-0.6, 0.4, swing))
      .turn('head', 0, lerp(0.5, -0.3, swing))
      .hand('right', lerp(-0.45, -0.05, swing), lerp(0.6, 0.4, swing), lerp(-0.15, 0.52, swing), 0.7)
      .hand('left', 0.24, 0.3, 0.3 - swing * 0.3)
  },
  spin: (draft) => lunge(draft, 0.8).turn('torso', 0.12).hand('right', -0.62, 0.36, 0.16, 0.2).hand('left', 0.5, 0.4, 0.1),
  dash: (draft) =>
    draft
      .leg('left', 1.1, 0.7)
      .leg('right', -0.75, 0.4, { heel: 0.7 })
      .settle(0.06)
      .turn('torso', 0.62)
      .turn('head', -0.5)
      .hand('right', -0.3, 0.12, -0.3)
      .hand('left', 0.28, 0.1, -0.3),
  charge: (draft, motion) =>
    step(draft, { ...motion, gait: 'run' })
      .turn('torso', 0.6, 0.35)
      .turn('head', -0.4, -0.3)
      .hand('right', -0.4, 0.15, -0.2, 0.7)
      .hand('left', 0.1, 0.4, 0.34),
  stagger: (draft, { time }) =>
    draft
      .leg('left', 0.5, 0.35)
      .leg('right', -0.1, 0.5)
      .settle()
      .turn('torso', -0.35, sin(time * 5) * 0.1, 0.1)
      .turn('head', -0.3, 0, sin(time * 5) * 0.2)
      .hand('right', -0.5, 0.3, 0.1)
      .hand('left', 0.48, 0.42, 0.12),
  down: (draft) => {
    draft.height = 0.13
    draft.pitch = -PI / 2
    draft.turn('torso', 0.02, 0.1).turn('head', 0.05, 0.7).turn('leg-left', -0.02, 0.3, 0.22).turn('shin-left', 0.05)
    draft.turn('leg-right', -0.35, -0.5, -0.2).turn('shin-right', 0.75).turn('foot-left', 0.5).turn('foot-right', 0.5)
    draft
      .turn('arm-left', 0.05, 0, 1.15)
      .turn('forearm-left', -0.1, 0, 0.6)
      .turn('arm-right', 0.05, 0, -0.55)
      .turn('forearm-right', -0.1, 0, 0.7)
    draft.held = { grip: at(0.42, 0.2, -0.02), turn: turned([-1.4, 0.2, 0.1]) }
    return draft
  },
}

// Mown from right to left, as far around as the blow reaches.
const mow = (draft: Draft, { progress, mirrored }: PersonMotion): Draft => {
  const swing = mirrored ? 1 - whip(progress) : whip(progress)
  const turn = lerp(-1.9, 1.75, swing)
  const twist = turn * 0.5
  const own = turn - twist
  return lunge(draft, 0.5 + swing * 0.5)
    .turn('torso', 0.2, twist)
    .turn('head', -0.1, -twist * 0.8)
    .wield([-0.1 + sin(own) * 0.18, 0.27, 0.36], [sin(own), lerp(0.15, -0.12, swing), cos(own)], [cos(own), 0, -sin(own)])
}

// From behind the head down to the ground.
const cleave = (draft: Draft, { progress }: PersonMotion): Draft => {
  const swing = whip(progress)
  const fall = lerp(-0.75, 1.85, swing)
  return lunge(draft, 0.2 + swing)
    .turn('torso', lerp(-0.25, 0.5, swing), lerp(-0.2, 0.05, swing))
    .turn('head', lerp(0.1, -0.35, swing))
    .wield(
      [lerp(-0.08, -0.02, swing), lerp(0.75, 0.2, swing), lerp(0.18, 0.42, swing)],
      [0, cos(fall), sin(fall)],
      [0, -sin(fall), cos(fall)],
      lerp(APART, 0.28, swing),
    )
}

const SHAFT_POSES: Partial<typeof POSES> = {
  fight: (draft, motion) => {
    const sway = motion.gait === 'still' ? sin(motion.time * 1.7) * 0.015 : sin(motion.phase) * 0.04
    return step(draft, motion).wield([-0.2, 0.2 + sway, 0.36], [-0.8, 0.4, 0.35], [0.2, 0.1, 1])
  },
  slash: mow,
  smash: cleave,
  spin: (draft) => lunge(draft, 0.8).turn('torso', 0.12).wield([-0.02, 0.28, 0.42], [0, 0, 1], [1, 0, 0], 0.28),
  dash: (draft, motion) => POSES.dash(draft, motion).wield([-0.2, 0.15, 0.28], [-0.9, 0.15, -0.3], [-0.3, 0, 0.9]),
}

const PAIR_POSES: Partial<typeof POSES> = {
  slash: (draft, motion) => (motion.mirrored ? slashLeft : slash)(draft, motion),
}

const BOW_POSES: Partial<typeof POSES> = {
  fight: (draft, motion) => {
    const sway = motion.gait === 'still' ? sin(motion.time * 1.7) * 0.015 : sin(motion.phase) * 0.04
    return step(draft, motion).bend([0.12, 0.2 + sway, 0.36], [-0.35, -0.35, 1], 0)
  },
  shoot: (draft, { progress }) => {
    // Let go when the blow lands, about a third of the way.
    const drawn = progress < 0.3 ? smoothstep(progress, 0, 0.22) : 1 - smoothstep(progress, 0.3, 0.42)
    return lunge(draft, 0.3)
      .turn('torso', 0.04, -0.5)
      .turn('head', 0, 0.45)
      .bend([0.2, 0.46, 0.38], [sin(0.5), 0, cos(0.5)], drawn)
  },
  spin: (draft) => lunge(draft, 0.8).turn('torso', 0.12).bend([0.12, 0.3, 0.38], [0, 0, 1], 0),
  dash: (draft, motion) => POSES.dash(draft, motion).bend([0.14, 0.16, 0.34], [-0.5, -0.4, 0.8], 0),
}

const POSES_WITH: Record<Motion['armed'], typeof POSES> = {
  rifle: POSES,
  blade: POSES,
  pair: { ...POSES, ...PAIR_POSES },
  shaft: { ...POSES, ...SHAFT_POSES },
  bow: { ...POSES, ...BOW_POSES },
}

export const PERSON: Anatomy = {
  joints: JOINTS,
  hip: HIP,
  pace: { still: 0, walk: 4.9, run: 2.7 },
  shadow: { width: 0.55, length: 0.55 },
  poseOf: (motion: Motion) => POSES_WITH[motion.armed][motion.stance as PersonStance](new Draft(), motion as PersonMotion),
}
