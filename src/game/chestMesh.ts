import * as THREE from 'three'
import type { RoomJson } from '../shared/room/schema.ts'
import { loadModel, meshesOf } from './models.ts'
import { signOf } from './signs.ts'

const SIGN_HEIGHT = 1.7

export class ChestMesh {
  readonly group = new THREE.Group()
  readonly ready: Promise<void>
  private readonly sign = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, transparent: true, map: signOf('item').texture }))
  private readonly glow = new THREE.Mesh(
    new THREE.CircleGeometry(1.1, 32).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: signOf('item').color, transparent: true, depthWrite: false }),
  )

  constructor({ at: [x, y], turn }: NonNullable<RoomJson['chest']>) {
    this.group.position.set(x, 0, y)
    this.sign.scale.setScalar(1.2)
    this.sign.renderOrder = 5
    this.glow.position.y = 0.03
    this.glow.renderOrder = 1
    this.group.add(this.sign, this.glow)
    this.ready = this.load(turn)
    this.update(false, 0)
  }

  private async load(turn: number): Promise<void> {
    const model = (await loadModel('chest')).clone()
    model.rotation.y = -turn
    for (const mesh of meshesOf(model)) {
      mesh.castShadow = true
      mesh.receiveShadow = true
      mesh.userData.shared = true
    }
    this.group.add(model)
  }

  // Calls out only while there is something to take.
  update(isWaiting: boolean, time: number): void {
    this.sign.visible = isWaiting
    this.glow.visible = isWaiting
    this.sign.position.y = SIGN_HEIGHT + Math.sin(time * 2) * 0.08
    this.glow.material.opacity = 0.3 + Math.sin(time * 3) * 0.12
  }

  dispose(): void {
    this.sign.material.dispose()
  }
}
