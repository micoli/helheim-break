import * as THREE from 'three'
import { angleGap } from '../shared/geometry/angle.ts'
import type { Point } from '../shared/geometry/polygon.ts'
import type { WeaponName } from '../shared/world/weapons.ts'
import { ARMS } from './arms.ts'
import { loadModel, meshesOf } from './models.ts'
import { type Anatomy, type Attitude, type Motion, mix, type Pose, type Stance } from './motion.ts'
import { HAND } from './person.ts'
import { createBlob } from './shapes.ts'

const BLEND_SECONDS = 0.09
const FALL_SECONDS = 0.35
// To set off, to stop, and to go from a walk to a run.
const GAIT_SECONDS = 0.14
// Beyond this between two frames, someone did not walk there.
const JUMP = 1.5
// How fast a body follows the way it faces.
const TURN_RATE = 26
const FLASH_SECONDS = 0.12

const smooth = (t: number) => t * t * (3 - 2 * t)
const approach = (from: number, to: number, step: number) => from + THREE.MathUtils.clamp(to - from, -step, step)

export class Figure {
  readonly group = new THREE.Group()
  private readonly posture = new THREE.Group()
  private readonly blob: THREE.Mesh
  private readonly joints = new Map<string, THREE.Object3D>()
  private readonly scale: number
  private readonly anatomy: Anatomy
  private readonly seed = Math.random() * 100
  private material: THREE.MeshLambertMaterial | null = null
  // What both hands hold, placed by the pose.
  private held: THREE.Object3D | undefined
  private armed: Motion['armed'] = 'blade'
  private stance: Stance = 'stand'
  private shown: Pose | null = null
  // The pose left behind when the stance changed, and how long ago.
  private left: { pose: Pose; age: number } | null = null
  private phase = 0
  private walking = 0
  private facing: number | null = null
  private flash = 0
  private isDisposed = false

  constructor(model: string, anatomy: Anatomy, scale = 1, weapon?: WeaponName) {
    this.scale = scale
    this.anatomy = anatomy
    this.posture.scale.setScalar(scale)
    this.blob = createBlob(anatomy.shadow.width * scale, anatomy.shadow.length * scale)
    this.group.add(this.posture, this.blob)
    void Promise.all([model, ...(weapon ? [weapon] : [])].map(loadModel)).then(([body, arm]) => {
      if (this.isDisposed) return
      this.dress(body!.clone())
      if (weapon) this.arm(arm!.clone(), weapon)
    })
  }

  private paint(object: THREE.Object3D): void {
    for (const mesh of meshesOf(object)) {
      this.material ??= (mesh.material as THREE.MeshLambertMaterial).clone()
      mesh.material = this.material
    }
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

  hit(): void {
    this.flash = FLASH_SECONDS
  }

  // `sunk` is how deep in the ground they still are.
  pose({ x, y }: Point, facing: number, moving: boolean, { gait, ...attitude }: Attitude, time: number, seconds: number, sunk = 0): void {
    const gap = Math.hypot(x - this.group.position.x, y - this.group.position.z)
    this.walking = approach(this.walking, moving ? 1 : 0, seconds / GAIT_SECONDS)
    const { stance, progress } = attitude
    if (gap < JUMP) this.phase += (gap * this.anatomy.pace[gait]) / this.scale
    this.facing = this.facing === null ? facing : this.facing + angleGap(facing, this.facing) * Math.min(1, seconds * TURN_RATE)
    this.group.position.set(x, 0, y)
    const spin = stance === 'spin' ? smooth(Math.min(1, progress)) * Math.PI * 2 : 0
    this.posture.rotation.set(0, Math.PI / 2 - this.facing + spin, 0)
    this.blob.rotation.y = this.posture.rotation.y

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

  private show({ joints, height, pitch, ahead, held }: Pose, sunk: number): void {
    for (const [joint, object] of this.joints) object.quaternion.copy(joints[joint]!)
    if (held) {
      this.held?.position.copy(held.grip)
      this.held?.quaternion.copy(held.turn)
    }
    // Turned around the hips, and centred on where they lie.
    const { hip } = this.anatomy
    const [body] = this.posture.children
    body?.rotation.set(pitch, 0, 0)
    body?.position.set(0, height - hip * Math.cos(pitch), ahead - hip * Math.sin(pitch))
    this.posture.position.y = -sunk
    this.blob.visible = sunk < 0.5
  }

  private glow(seconds: number): void {
    if (!this.material) return
    this.flash = Math.max(0, this.flash - seconds)
    const isLit = this.flash > 0
    // The emissive map only lights a few parts, hence the whole colour.
    this.material.color.setScalar(isLit ? 6 : 1)
  }

  // The glow of their eyes, from 1 to 0 once out.
  shine(share: number): void {
    // Below zero, it takes away the bright paint under the glow, which would still look lit.
    if (this.material?.emissiveMap) this.material.emissive.setScalar(share * 2 - 1)
  }

  fade(opacity: number): void {
    if (!this.material) return
    this.material.transparent = opacity < 1
    this.material.opacity = opacity
    ;(this.blob.material as THREE.Material).opacity = opacity * 0.45
  }

  dispose(): void {
    this.isDisposed = true
    this.material?.dispose()
    ;(this.blob.material as THREE.Material).dispose()
    this.group.removeFromParent()
  }
}
