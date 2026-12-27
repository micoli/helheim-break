import * as THREE from 'three'
import type { HoundStance } from './hound.ts'
import type { PersonStance } from './person.ts'

export type Stance = PersonStance | HoundStance
export type Gait = 'still' | 'walk' | 'run'

export interface Attitude<S extends Stance = Stance> {
  stance: S
  progress: number
  mirrored: boolean
  gait: Exclude<Gait, 'still'>
  fierce: boolean
}

export interface Motion<S extends Stance = Stance> {
  stance: S
  gait: Gait
  // Of the step, in radians, two steps to a turn.
  phase: number
  time: number
  armed: 'rifle' | 'blade' | 'pair' | 'shaft' | 'bow'
  // Some tread softly, others walk upright.
  soft: boolean
  // How far into its gesture the stance is, from 0 to 1.
  progress: number
  // A slash from left to right.
  mirrored: boolean
  // Beside themselves with rage.
  fierce: boolean
}

export interface Pose<J extends string = string> {
  joints: Record<J, THREE.Quaternion>
  // Of the hips above the ground.
  height: number
  // Turns the whole body, from upright to lying on its front.
  pitch: number
  // Turns the hips around the length of the body, belly to the left.
  roll: number
  // How far the body is thrown ahead of its place.
  ahead: number
  // What both hands hold.
  held?: { grip: THREE.Vector3; turn: THREE.Quaternion }
}

// How a kind of body is made and moves: all a figure knows of the model it animates.
export interface Anatomy {
  joints: readonly string[]
  // What the whole body turns around, above the ground of its model.
  hip: number
  // How much of a turn of the steps a cell walked takes, so that feet do not slide.
  pace: Record<Gait, number>
  shadow: { width: number; length: number }
  poseOf(motion: Motion): Pose
}

// Moves a pose towards another, from 0 to 1.
export const mix = (pose: Pose, other: Pose, t: number): void => {
  const { lerp } = THREE.MathUtils
  for (const [joint, turn] of Object.entries(pose.joints)) turn.slerp(other.joints[joint]!, t)
  pose.height = lerp(pose.height, other.height, t)
  pose.pitch = lerp(pose.pitch, other.pitch, t)
  pose.roll = lerp(pose.roll, other.roll, t)
  pose.ahead = lerp(pose.ahead, other.ahead, t)
  if (!pose.held || !other.held) return
  pose.held.grip.lerp(other.held.grip, t)
  pose.held.turn.slerp(other.held.turn, t)
}
