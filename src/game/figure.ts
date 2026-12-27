import * as THREE from 'three'
import type { Point } from '../shared/geometry/polygon.ts'
import type { WeaponName } from '../shared/world/weapons.ts'
import { ARMS } from './arms.ts'
import { Body } from './body.ts'
import { loadModel } from './models.ts'
import { type Anatomy, type Attitude, type Motion, mix, type Pose, type Stance } from './motion.ts'
import { HAND } from './person.ts'

const BLEND_SECONDS = 0.09
const FALL_SECONDS = 0.35
// To set off, to stop, and to go from a walk to a run.
const GAIT_SECONDS = 0.14
// Beyond this between two frames, someone did not walk there.
const JUMP = 1.5

const smooth = (t: number) => t * t * (3 - 2 * t)
const approach = (from: number, to: number, step: number) => from + THREE.MathUtils.clamp(to - from, -step, step)

// Animated by poses made on the spot.
export class Figure extends Body {
  private readonly joints = new Map<string, THREE.Object3D>()
  private readonly scale: number
  private readonly anatomy: Anatomy
  private readonly seed = Math.random() * 100
  // What both hands hold, placed by the pose.
  private held: THREE.Object3D | undefined
  private armed: Motion['armed'] = 'blade'
  private stance: Stance = 'stand'
  private shown: Pose | null = null
  // The pose left behind when the stance changed, and how long ago.
  private left: { pose: Pose; age: number } | null = null
  private phase = 0
  private walking = 0
  // Once their models are there.
  readonly ready: Promise<void>

  constructor(model: string, anatomy: Anatomy, scale = 1, weapon?: WeaponName) {
    super(scale, anatomy.shadow)
    this.scale = scale
    this.anatomy = anatomy
    this.ready = Promise.all([model, ...(weapon ? [weapon] : [])].map(loadModel)).then(([body, arm]) => {
      if (this.isDisposed) return
      this.dress(body!.clone())
      if (weapon) this.arm(arm!.clone(), weapon)
    })
  }

  private arm(model: THREE.Object3D, weapon: WeaponName): void {
    this.paint(model)
    this.armed = ARMS[weapon].held
    if (this.armed === 'blade' || this.armed === 'pair') {
      model.position.copy(HAND)
      if (this.armed === 'pair') this.joints.get('forearm-left')?.add(model.clone())
      this.joints.get('forearm-right')?.add(model)
      return
    }
    this.held = model
    this.joints.get('torso')?.add(model)
  }

  private dress(model: THREE.Object3D): void {
    this.paint(model)
    for (const joint of this.anatomy.joints) this.joints.set(joint, model.getObjectByName(joint)!)
    this.held = model.getObjectByName('rifle')
    if (this.held) this.armed = 'rifle'
    this.posture.add(model)
  }

  // `sunk` is how deep in the ground they still are.
  pose(at: Point, facing: number, moving: boolean, { gait, ...attitude }: Attitude, time: number, seconds: number, sunk = 0): void {
    const { stance, progress } = attitude
    const spin = stance === 'spin' ? smooth(Math.min(1, progress)) * Math.PI * 2 : 0
    const gap = this.place(at, facing, seconds, spin)
    this.walking = approach(this.walking, moving ? 1 : 0, seconds / GAIT_SECONDS)
    if (gap < JUMP) this.phase += (gap * this.anatomy.pace[gait]) / this.scale

    if (stance !== this.stance && this.shown) this.left = { pose: this.shown, age: 0 }
    this.stance = stance
    const motion: Motion = {
      ...attitude,
      gait: 'still',
      phase: this.phase,
      time: time + this.seed,
      armed: this.armed,
      soft: true,
    }
    const pose = this.anatomy.poseOf(this.walking > 0 ? { ...motion, gait } : motion)
    if (this.walking > 0 && this.walking < 1) mix(pose, this.anatomy.poseOf(motion), 1 - smooth(this.walking))
    this.shown = pose
    if (this.left) this.blend(this.left, pose, seconds)
    this.show(pose, sunk)
    this.glow(seconds)
  }

  private blend(left: { pose: Pose; age: number }, pose: Pose, seconds: number): void {
    left.age += seconds
    const done = left.age / (this.stance === 'down' ? FALL_SECONDS : BLEND_SECONDS)
    if (done >= 1) {
      this.left = null
      return
    }
    mix(pose, left.pose, 1 - smooth(done))
  }

  private show({ joints, height, pitch, roll, ahead, held }: Pose, sunk: number): void {
    for (const [joint, object] of this.joints) object.quaternion.copy(joints[joint]!)
    if (held) {
      this.held?.position.copy(held.grip)
      this.held?.quaternion.copy(held.turn)
    }
    // Turned around the hips, and centred on where they lie.
    const { hip } = this.anatomy
    const [body] = this.posture.children
    body?.rotation.set(pitch, roll, 0)
    body?.position.set(0, height - hip * Math.cos(pitch), ahead - hip * Math.sin(pitch))
    this.sink(sunk)
  }
}
