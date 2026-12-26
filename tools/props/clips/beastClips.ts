import { Euler, MathUtils, Quaternion, Vector3 } from 'three'
import { HOUND, type HoundStance } from '../../../src/game/hound.ts'
import { mix, type Pose } from '../../../src/game/motion.ts'
import { between, type Clip, clipOf, smooth } from './clip.ts'

type Angles = readonly [number, number, number]

// Turns of bones by name, those left out being at rest, and the place of the whole body.
export interface BeastShape {
  bones?: Record<string, Angles>
  rise?: number
  ahead?: number
  pitch?: number
  yaw?: number
}
type BeastKey = readonly [at: number, shape: BeastShape]
export type BeastMoves = Record<string, { seconds: number; keys: readonly BeastKey[] }>

const turned = ([x, y, z]: Angles) => new Quaternion().setFromEuler(new Euler(x, y, z, 'YXZ'))
const NONE: Angles = [0, 0, 0]
const { lerp } = MathUtils

export const beastClips = (moves: BeastMoves): Clip[] =>
  Object.entries(moves).map(([name, { seconds, keys }]) => {
    const names = [...new Set(keys.flatMap(([, { bones = {} }]) => Object.keys(bones)))]
    return clipOf(name, seconds, (progress) => {
      const [from, to, share] = between(keys, progress)
      const along = (part: 'rise' | 'ahead' | 'pitch' | 'yaw') => lerp(from[part] ?? 0, to[part] ?? 0, share)
      const yaw = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), along('yaw'))
      return {
        turns: Object.fromEntries(
          names.map((bone) => [bone, turned(from.bones?.[bone] ?? NONE).slerp(turned(to.bones?.[bone] ?? NONE), share)]),
        ),
        root: {
          place: new Vector3(0, along('rise'), along('ahead')).applyQuaternion(yaw),
          turn: yaw.clone().multiply(turned([along('pitch'), 0, 0])),
        },
      }
    })
  })

// A stance of the game, held for some seconds while it goes from one progress to another.
interface Step {
  stance: HoundStance
  seconds: number
  from?: number
  to?: number
  gait?: 'walk' | 'run'
  // How many turns of the steps, and of the whole body.
  steps?: number
  turns?: number
}
export type HoundMoves = Record<string, { fierce?: boolean; steps: readonly Step[] }>

const BLEND = 0.12
const LOOP_FROM = 0.75

export const houndClips = (moves: HoundMoves): Clip[] =>
  Object.entries(moves).map(([name, { fierce = false, steps }]) => {
    const total = steps.reduce((sum, { seconds }) => sum + seconds, 0)
    const starts = steps.map((_, i) => steps.slice(0, i).reduce((sum, { seconds }) => sum + seconds, 0))
    const poseAt = (i: number, time: number): Pose => {
      const { stance, seconds, from = 0, to = 1, gait, steps: count = 1 } = steps[i]!
      const share = MathUtils.clamp((time - starts[i]!) / seconds, 0, 1)
      const progress = lerp(from, to, share)
      return HOUND.poseOf({
        stance,
        gait: gait ?? 'still',
        phase: share * count * Math.PI * 2,
        time,
        armed: 'blade',
        soft: true,
        progress,
        mirrored: false,
        fierce,
      })
    }
    return clipOf(name, total, (progress) => {
      const time = progress * total
      const i = Math.max(
        0,
        starts.findLastIndex((start) => start <= time),
      )
      const pose = poseAt(i, time)
      const age = time - starts[i]!
      if (i > 0 && age < BLEND) mix(pose, poseAt(i - 1, starts[i]!), 1 - smooth(age / BLEND))
      // Comes back to where it started, for the loop.
      if (name === 'idle' && progress > LOOP_FROM) mix(pose, poseAt(0, 0), smooth((progress - LOOP_FROM) / (1 - LOOP_FROM)))
      const { turns = 0, seconds } = steps[i]!
      const yaw = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), smooth(Math.min(1, age / seconds)) * turns * Math.PI * 2)
      const { height, pitch, ahead, joints } = pose
      const place = new Vector3(0, height - HOUND.hip * Math.cos(pitch), ahead - HOUND.hip * Math.sin(pitch)).applyQuaternion(yaw)
      return { turns: joints, root: { place, turn: yaw.clone().multiply(turned([pitch, 0, 0])) } }
    })
  })
