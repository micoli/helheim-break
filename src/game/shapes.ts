import * as THREE from 'three'
import type { Shape } from '../shared/world/rules.ts'

// All lie flat on the ground and point towards +x.
const flat = <T extends THREE.BufferGeometry>(geometry: T): T => geometry.rotateX(-Math.PI / 2)

export const sector = (inner: number, outer: number, half: number) =>
  flat(new THREE.RingGeometry(inner, outer, Math.max(8, Math.ceil(half * 14)), 1, -half, half * 2))

export const geometryOf = (shape: Shape): THREE.BufferGeometry => {
  if (shape.kind === 'circle') return flat(new THREE.CircleGeometry(shape.radius, 40))
  if (shape.kind === 'arc') return sector(0, shape.reach, shape.half)
  if (shape.kind === 'ring') return sector(shape.inner, shape.outer, Math.PI)
  return flat(new THREE.PlaneGeometry(shape.length, shape.width).translate(shape.length / 2, 0, 0))
}

// In pairs of points, so that a border may be made of several lines.
const linesOf = (...lines: [number, number][][]) =>
  new THREE.BufferGeometry().setFromPoints(
    lines.flatMap((points) => points.slice(1).flatMap((to, i) => [points[i]!, to].map(([x, y]) => new THREE.Vector3(x, 0, y)))),
  )

const curveOf = (reach: number, half: number) =>
  Array.from({ length: 41 }, (_, i): [number, number] => {
    const angle = -half + (i / 40) * half * 2
    return [Math.cos(angle) * reach, Math.sin(angle) * reach]
  })

// What fills up until the move lands: outwards from the inner edge of a ring, whose centre stays safe.
export const fillingOf = (shape: Shape): THREE.BufferGeometry => {
  if (shape.kind !== 'ring') return geometryOf(shape)
  const closed = sector(shape.inner, shape.inner + 1e-3, Math.PI)
  const open = sector(shape.inner, shape.outer, Math.PI)
  closed.morphAttributes.position = [open.getAttribute('position')]
  return closed
}

export const borderOf = (shape: Shape): THREE.BufferGeometry => {
  if (shape.kind === 'line') {
    const half = shape.width / 2
    return linesOf([
      [0, -half],
      [shape.length, -half],
      [shape.length, half],
      [0, half],
      [0, -half],
    ])
  }
  if (shape.kind === 'ring') return linesOf(curveOf(shape.inner, Math.PI), curveOf(shape.outer, Math.PI))
  if (shape.kind === 'circle') return linesOf(curveOf(shape.radius, Math.PI))
  return linesOf([[0, 0], ...curveOf(shape.reach, shape.half), [0, 0]])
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
export const createBlob = (width: number, length = width): THREE.Mesh => {
  blobTexture ??= paintBlob()
  const mesh = new THREE.Mesh(
    blobGeometry,
    new THREE.MeshBasicMaterial({ map: blobTexture, transparent: true, opacity: 0.45, depthWrite: false }),
  )
  mesh.scale.set(width, 1, length)
  mesh.position.y = 0.02
  mesh.renderOrder = 1
  return mesh
}
