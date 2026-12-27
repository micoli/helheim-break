import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import type { Gait, Motion } from './motion.ts'
import { HAND, PERSON, type PersonStance } from './person.ts'

const SHOULDER = { x: 0.222, y: 0.46 }
const ELBOW = new THREE.Vector3(0, -0.28, 0)

// How far each hand is from the shaft, or from where it is gripped, all measured from the waist.
const gapsOf = (stance: PersonStance, more: Partial<Motion> = {}, to: 'shaft' | 'grip' = 'shaft') => {
  const motion: Motion = {
    stance,
    gait: 'still',
    phase: 0,
    time: 1,
    armed: 'shaft',
    soft: true,
    progress: 0,
    mirrored: false,
    fierce: false,
  }
  const { joints, held } = PERSON.poseOf({ ...motion, ...more })
  const shaft = new THREE.Vector3(0, 0, 1).applyQuaternion(held!.turn)
  return (['left', 'right'] as const).map((side) => {
    const hand = HAND.clone().applyQuaternion(joints[`forearm-${side}`]!).add(ELBOW).applyQuaternion(joints[`arm-${side}`]!)
    hand.add(new THREE.Vector3(side === 'left' ? SHOULDER.x : -SHOULDER.x, SHOULDER.y, 0)).sub(held!.grip)
    return to === 'grip' ? hand.length() : hand.cross(shaft).length()
  })
}

describe('a two-handed axe, a staff or a spear', () => {
  it('stays in both hands, at rest, on the move and all along its blows', () => {
    for (const gait of ['still', 'run'] satisfies Gait[])
      for (let phase = 0; phase < 6.3; phase += 0.5)
        for (const gap of gapsOf('fight', { gait, phase })) expect(gap, `${gait} ${phase}`).toBeLessThan(0.05)
    for (const stance of ['slash', 'smash', 'thrust', 'spin', 'dash'] as const)
      for (let progress = 0; progress <= 1; progress += 0.05)
        for (const mirrored of [false, true])
          for (const gap of gapsOf(stance, { progress, mirrored })) expect(gap, `${stance} ${progress}`).toBeLessThan(0.05)
  })
})

describe('a bow', () => {
  it('stays in the left hand, at rest, on the move and all along a shot', () => {
    const gapOf = (stance: PersonStance, more: Partial<Motion> = {}) => gapsOf(stance, { ...more, armed: 'bow' }, 'grip')[0]!
    for (let phase = 0; phase < 6.3; phase += 0.5) expect(gapOf('fight', { gait: 'run', phase })).toBeLessThan(0.05)
    for (const stance of ['shoot', 'spin', 'dash'] as const)
      for (let progress = 0; progress <= 1; progress += 0.05)
        expect(gapOf(stance, { progress }), `${stance} ${progress}`).toBeLessThan(0.05)
  })
})
