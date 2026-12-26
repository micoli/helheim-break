import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { MODELS } from '../../tools/props/models.ts'
import { HOUND, type HoundStance } from './hound.ts'
import type { Gait, Motion } from './motion.ts'

const PARTS = MODELS.garm!()

// The bones of the model, set in a pose as the figure does.
const pose = (stance: HoundStance, more: Partial<Motion> = {}) => {
  const motion: Motion = {
    stance,
    gait: 'still',
    phase: 0,
    time: 1,
    armed: 'blade',
    soft: true,
    progress: 1,
    mirrored: false,
    fierce: false,
  }
  const { joints, height, pitch, ahead } = HOUND.poseOf({ ...motion, ...more })
  const body = new THREE.Group()
  const nodes = new Map(PARTS.flatMap(({ node }) => (node ? [[node.name, node]] : [])))
  const objects = new Map([...nodes.keys()].map((name) => [name, new THREE.Group()]))
  for (const [name, { pivot, parent }] of nodes) {
    const [px, py, pz] = nodes.get(parent ?? '')?.pivot ?? [0, 0, 0]
    const object = objects.get(name)!
    object.position.set(pivot[0] - px, pivot[2] - pz, py - pivot[1])
    object.quaternion.copy(joints[name]!)
    ;(objects.get(parent ?? '') ?? body).add(object)
  }
  body.rotation.x = pitch
  body.position.set(0, height - HOUND.hip * Math.cos(pitch), ahead - HOUND.hip * Math.sin(pitch))
  body.updateMatrixWorld(true)
  return (name: string) => objects.get(name)!.getWorldPosition(new THREE.Vector3())
}
const PAWS = { 'front-left-paw': 0.1, 'front-right-paw': 0.1, 'hind-left-paw': 0.08, 'hind-right-paw': 0.08 }

describe('the hound', () => {
  it('has a model with a bone for each joint, and no other', () => {
    expect([...new Set(PARTS.flatMap(({ node }) => node?.name ?? []))].sort()).toEqual([...HOUND.joints].sort())
  })

  it('keeps his paws on the ground when he stands, however he holds himself', () => {
    for (const stance of ['prowl', 'pant', 'snarl', 'crouch', 'inhale', 'howl', 'land'] as const) {
      const placeOf = pose(stance)
      for (const [paw, height] of Object.entries(PAWS)) expect(placeOf(paw).y, `${stance} ${paw}`).toBeCloseTo(height, 1)
    }
  })

  it('never sinks a paw into the ground when he walks or runs', () => {
    for (const gait of ['walk', 'run'] satisfies Gait[]) {
      for (let phase = 0; phase < 6.3; phase += 0.3) {
        const placeOf = pose('prowl', { gait, phase })
        for (const [paw, height] of Object.entries(PAWS)) expect(placeOf(paw).y, `${gait} ${paw}`).toBeGreaterThan(height - 0.06)
      }
    }
  })

  it('drags his chain on the ground', () => {
    expect(pose('prowl')(`chain-5`).y).toBeLessThan(0.15)
  })
})
