import * as THREE from 'three'
import type { Shape } from '../shared/world/rules.ts'

// All lie flat on the ground and point towards +x.
const flat = <T extends THREE.BufferGeometry>(geometry: T): T => geometry.rotateX(-Math.PI / 2)

export const sector = (inner: number, outer: number, half: number) =>
  flat(new THREE.RingGeometry(inner, outer, Math.max(8, Math.ceil(half * 14)), 1, -half, half * 2))

export const geometryOf = (shape: Shape): THREE.BufferGeometry => {
  if (shape.kind === 'circle') return flat(new THREE.CircleGeometry(shape.radius, 40))
  if (shape.kind === 'arc') return sector(0, shape.reach, shape.half)
  return flat(new THREE.PlaneGeometry(shape.length, shape.width).translate(shape.length / 2, 0, 0))
}

const outlineRing = (points: [number, number][]) =>
  new THREE.BufferGeometry().setFromPoints(points.map(([x, y]) => new THREE.Vector3(x, 0, y)))

export const borderOf = (shape: Shape): THREE.BufferGeometry => {
  if (shape.kind === 'line') {
    const half = shape.width / 2
    return outlineRing([
      [0, -half],
      [shape.length, -half],
      [shape.length, half],
      [0, half],
      [0, -half],
    ])
  }
  const [reach, half] = shape.kind === 'arc' ? [shape.reach, shape.half] : [shape.radius, Math.PI]
  const curve = Array.from({ length: 41 }, (_, i): [number, number] => {
    const angle = -half + (i / 40) * half * 2
    return [Math.cos(angle) * reach, Math.sin(angle) * reach]
  })
  return outlineRing(shape.kind === 'arc' ? [[0, 0], ...curve, [0, 0]] : curve)
}

let blobTexture: THREE.CanvasTexture | null = null
const blobGeometry = flat(new THREE.PlaneGeometry(2, 2))

const paintBlob = () => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const pen = canvas.getContext('2d')!
  const fill = pen.createRadialGradient(32, 32, 6, 32, 32, 32)
  fill.addColorStop(0, '#000f')
  fill.addColorStop(1, '#0000')
  pen.fillStyle = fill
  pen.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(canvas)
}

// A soft round shadow, far cheaper than a cast one.
export const createBlob = (radius: number): THREE.Mesh => {
  blobTexture ??= paintBlob()
  const mesh = new THREE.Mesh(
    blobGeometry,
    new THREE.MeshBasicMaterial({ map: blobTexture, transparent: true, opacity: 0.45, depthWrite: false }),
  )
  mesh.scale.setScalar(radius)
  mesh.position.y = 0.02
  mesh.renderOrder = 1
  return mesh
}
