import * as THREE from 'three'

const WIDTH = 1.1

// Shown over an enemy once it has been hurt.
export class HealthBar {
  readonly group = new THREE.Group()
  private readonly back = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0x14121a, depthTest: false }))
  private readonly front = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xff5a4a, depthTest: false }))

  constructor(height: number) {
    this.group.position.y = height
    this.back.scale.set(WIDTH + 0.08, 0.17, 1)
    this.back.renderOrder = 5
    this.front.renderOrder = 6
    // Emptied from its right end.
    this.front.center.set(0, 0.5)
    this.group.add(this.back, this.front)
    this.group.visible = false
  }

  update(share: number, right: THREE.Vector3): void {
    this.group.visible = share < 1 && share > 0
    this.front.scale.set(Math.max(0.001, WIDTH * share), 0.09, 1)
    this.front.position.copy(right).multiplyScalar(-WIDTH / 2)
  }

  dispose(): void {
    this.back.material.dispose()
    this.front.material.dispose()
  }
}
