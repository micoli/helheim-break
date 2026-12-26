import * as THREE from 'three'

const POOL = 160
const GRAVITY = 14

interface Spark {
  at: THREE.Vector3
  speed: THREE.Vector3
  left: number
  size: number
}

export class Sparks {
  readonly mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), POOL)
  private readonly sparks: Spark[] = Array.from({ length: POOL }, () => ({
    at: new THREE.Vector3(),
    speed: new THREE.Vector3(),
    left: 0,
    size: 0,
  }))
  private readonly matrix = new THREE.Matrix4()
  private next = 0

  constructor() {
    this.mesh.frustumCulled = false
    for (let i = 0; i < POOL; i++) this.mesh.setColorAt(i, new THREE.Color(0xffffff))
  }

  burst({ x, y }: { x: number; y: number }, count: number, color: number, force = 5): void {
    const tint = new THREE.Color(color)
    for (let i = 0; i < count; i++) {
      const spark = this.sparks[this.next]!
      const angle = Math.random() * Math.PI * 2
      const out = force * (0.4 + Math.random() * 0.6)
      spark.at.set(x, 0.9, y)
      spark.speed.set(Math.cos(angle) * out, 2 + Math.random() * force * 0.7, Math.sin(angle) * out)
      spark.left = 0.35 + Math.random() * 0.3
      spark.size = 0.06 + Math.random() * 0.09
      this.mesh.setColorAt(this.next, tint)
      this.next = (this.next + 1) % POOL
    }
    this.mesh.instanceColor!.needsUpdate = true
  }

  update(seconds: number): void {
    this.sparks.forEach((spark, i) => {
      spark.left -= seconds
      const size = spark.left > 0 ? spark.size * Math.min(1, spark.left * 5) : 0
      spark.speed.y -= GRAVITY * seconds
      spark.at.addScaledVector(spark.speed, seconds)
      if (spark.at.y < 0.05) spark.at.y = 0.05
      this.matrix.makeScale(size, size, size).setPosition(spark.at)
      this.mesh.setMatrixAt(i, this.matrix)
    })
    this.mesh.instanceMatrix.needsUpdate = true
  }

  dispose(): void {
    this.mesh.dispose()
    this.mesh.geometry.dispose()
    ;(this.mesh.material as THREE.Material).dispose()
  }
}
