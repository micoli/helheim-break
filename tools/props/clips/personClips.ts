import { Euler, MathUtils, Quaternion, Vector3 } from 'three'
import { type Motion, mix } from '../../../src/game/motion.ts'
import { Draft, PERSON } from '../../../src/game/person.ts'
import { between, type Clip, clipOf, type Frame } from './clip.ts'

type Angles = readonly [number, number, number]
type Hand = readonly [x: number, y: number, z: number, out?: number]

// What is left out is taken from the way the person stands ready. Angles are in radians, hands are placed from the waist, the left on +x.
export interface Shape {
  // Thigh then knee, the left leg first.
  legs?: readonly [number, number, number, number]
  apart?: number
  lift?: number
  torso?: Angles
  head?: Angles
  right?: Hand
  left?: Hand
  // For those who carry something in both hands: the grip, then where it points.
  hold?: readonly [grip: Angles, towards: Angles]
  weapon?: Angles
  offhand?: Angles
  // Where the point of the weapon goes, whatever the arm does.
  aim?: Angles
  // The left forearm wears a shield, kept towards the enemy.
  isShielded?: boolean
  ahead?: number
  aside?: number
  pitch?: number
  yaw?: number
}
export type Key = readonly [at: number, shape: Shape]

export interface Manner {
  // How far the weapon is drawn leaning to the front, in degrees from hanging down.
  leaning?: number
  ready: Shape
  // How they fidget when nothing happens.
  idle: { seconds: number; keys: readonly Key[] }
  gait: { kind: 'walk' | 'run'; seconds: number; limp?: number; sway?: number; swing?: number }
  moves: Record<string, { seconds: number; keys: readonly Key[] }>
}

const turned = ([x, y, z]: Angles) => new Quaternion().setFromEuler(new Euler(x, y, z, 'YXZ'))
const NONE: Angles = [0, 0, 0]

const dress = (draft: Draft, { torso = NONE, head = NONE, right, left, hold }: Shape): Draft => {
  draft.joints.torso.multiply(turned(torso))
  draft.joints.head.multiply(turned(head))
  if (hold) draft.hold(...hold)
  if (right) draft.hand('right', ...right)
  if (left) draft.hand('left', ...left)
  return draft
}

const draftOf = (shape: Shape): Draft => {
  const { legs = [0.12, 0.24, 0.02, 0.2], apart = 0.09, lift = 0, ahead = 0, pitch = 0 } = shape
  const draft = new Draft().leg('left', legs[0], legs[1], { apart }).leg('right', legs[2], legs[3], { apart }).settle(lift)
  draft.ahead = ahead
  draft.pitch = pitch
  return dress(draft, shape)
}

// From where a shield faces on its forearm to the front.
const SHIELD_TURN = -Math.PI / 3
const shieldOf = ({ joints }: Draft): Quaternion =>
  joints.torso
    .clone()
    .multiply(joints['arm-left'])
    .multiply(joints['forearm-left'])
    .invert()
    .multiply(turned([0, SHIELD_TURN, 0]))

const handOf = ({ joints }: Draft) => joints.torso.clone().multiply(joints['arm-right']).multiply(joints['forearm-right'])
const weaponOf = (draft: Draft, { aim, weapon = NONE }: Shape, leaning: number): Quaternion => {
  if (!aim) return handOf(draft).multiply(turned(weapon))
  const angle = MathUtils.degToRad(leaning)
  return new Quaternion().setFromUnitVectors(new Vector3(0, -Math.cos(angle), Math.sin(angle)), new Vector3(...aim).normalize())
}

const frameOf = (draft: Draft, yaw: number, aside: number, tools: Record<string, Quaternion>, isHolding: boolean): Frame => {
  const { hip } = PERSON
  const { height, pitch, roll, ahead, joints, held } = draft
  const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw)
  const place = new Vector3(aside, height - hip * Math.cos(pitch), ahead - hip * Math.sin(pitch)).applyQuaternion(turn)
  return {
    turns: { ...joints, ...tools, ...(isHolding ? { rifle: held.turn } : {}) },
    places: isHolding ? { rifle: held.grip } : {},
    root: { place, turn: turn.clone().multiply(turned([pitch, roll, 0])) },
  }
}

const played = (name: string, seconds: number, { ready, leaning = 50 }: Manner, keys: readonly Key[]): Clip => {
  const full = keys.map(([at, shape]): Key => [at, { ...ready, ...shape }])
  const toolsUsed = (['weapon', 'offhand'] as const).filter((tool) => full.some(([, shape]) => shape[tool]))
  const isAimed = full.some(([, { aim }]) => aim)
  return clipOf(name, seconds, (progress) => {
    const [from, to, share] = between(full, progress)
    const draft = draftOf(from)
    const next = draftOf(to)
    const pointed = weaponOf(draft, from, leaning).slerp(weaponOf(next, to, leaning), share)
    mix(draft, next, share)
    const { lerp } = MathUtils
    const tools: Record<string, Quaternion> = Object.fromEntries(
      toolsUsed.map((tool) => [tool, turned(from[tool] ?? NONE).slerp(turned(to[tool] ?? NONE), share)]),
    )
    if (isAimed) tools.weapon = handOf(draft).invert().multiply(pointed)
    if (ready.isShielded) tools.offhand = shieldOf(draft)
    return frameOf(draft, lerp(from.yaw ?? 0, to.yaw ?? 0, share), lerp(from.aside ?? 0, to.aside ?? 0, share), tools, Boolean(ready.hold))
  })
}

const walked = ({ ready, leaning = 50, gait: { kind, seconds, limp = 0, sway = 0, swing = 0.08 } }: Manner): Clip =>
  clipOf('move', seconds, (progress) => {
    const turn = progress * Math.PI * 2
    const phase = turn + limp * Math.sin(turn)
    const motion: Motion = {
      stance: 'fight',
      gait: kind,
      phase,
      time: 0,
      armed: ready.hold ? 'rifle' : 'blade',
      soft: false,
      progress: 0,
      mirrored: false,
      fierce: false,
    }
    const draft = PERSON.poseOf(motion) as Draft
    const swung = (hand: Hand | undefined, side: number): Hand | undefined =>
      hand && [hand[0], hand[1], hand[2] + Math.sin(phase) * swing * side, hand[3]]
    const [x, y, z] = ready.torso ?? NONE
    dress(draft, { ...ready, torso: [x, y, z + Math.cos(phase) * sway], right: swung(ready.right, 1), left: swung(ready.left, -1) })
    const tools = {
      ...(ready.isShielded ? { offhand: shieldOf(draft) } : {}),
      ...(ready.aim
        ? {
            weapon: handOf(draft)
              .invert()
              .multiply(weaponOf(draft, ready, leaning)),
          }
        : {}),
    }
    return frameOf(draft, 0, 0, tools, Boolean(ready.hold))
  })

export const personClips = (manner: Manner): Clip[] => [
  played('idle', manner.idle.seconds, manner, manner.idle.keys),
  walked(manner),
  ...Object.entries(manner.moves).map(([name, { seconds, keys }]) => played(name, seconds, manner, keys)),
]
