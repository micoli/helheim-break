import * as THREE from 'three'
import type { Ground } from '../shared/room/schema.ts'

interface Look {
  base: string
  specks: string[]
  // Draws joints every so many cells.
  joints?: { every: number; color: string; staggered?: boolean }
  blades?: string[]
}

const LOOKS: Record<Ground, Look> = {
  grass: { base: '#54693f', specks: ['#4a5d37', '#5f7549', '#465a34'], blades: ['#465a34', '#6a8152'] },
  dirt: { base: '#77634a', specks: ['#6a5741', '#847055'] },
  concrete: { base: '#7d7a74', specks: ['#73706a', '#88857f'], joints: { every: 2, color: '#64615b' } },
  tile: { base: '#6d6a7a', specks: ['#646172', '#777485'], joints: { every: 1, color: '#514e5e' } },
}
const CELLS = 4
const PIXELS_PER_CELL = 48
const SIZE = CELLS * PIXELS_PER_CELL
const PATCHES = 420
const BLADES = 260

// Drawn again across the borders it overlaps, so that the texture repeats without a seam.
const repeated = (pen: CanvasRenderingContext2D, x: number, y: number, reach: number, draw: () => void) => {
  for (const dx of [-SIZE, 0, SIZE]) {
    for (const dy of [-SIZE, 0, SIZE]) {
      const [left, top] = [x + dx, y + dy]
      if (left < -reach || top < -reach || left > SIZE + reach || top > SIZE + reach) continue
      pen.save()
      pen.translate(left, top)
      draw()
      pen.restore()
    }
  }
}

const drawPatch = (pen: CanvasRenderingContext2D, color: string) => {
  const radius = 4 + Math.random() * 14
  const [turn, flat] = [Math.random() * Math.PI, 0.5 + Math.random() * 0.5]
  const fill = pen.createRadialGradient(0, 0, 0, 0, 0, radius)
  fill.addColorStop(0, `${color}a0`)
  fill.addColorStop(1, `${color}00`)
  repeated(pen, Math.random() * SIZE, Math.random() * SIZE, radius, () => {
    pen.rotate(turn)
    pen.scale(1, flat)
    pen.fillStyle = fill
    pen.fillRect(-radius, -radius, radius * 2, radius * 2)
  })
}

const drawBlade = (pen: CanvasRenderingContext2D, color: string) => {
  const [lean, length] = [(Math.random() - 0.5) * 5, 4 + Math.random() * 5]
  repeated(pen, Math.random() * SIZE, Math.random() * SIZE, length, () => {
    pen.strokeStyle = `${color}90`
    pen.beginPath()
    pen.moveTo(0, 0)
    pen.quadraticCurveTo(0, -length / 2, lean, -length)
    pen.stroke()
  })
}

const paint = ({ base, specks, joints, blades }: Look) => {
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const pen = canvas.getContext('2d')!
  pen.fillStyle = base
  pen.fillRect(0, 0, SIZE, SIZE)
  for (let i = 0; i < PATCHES; i++) drawPatch(pen, specks[i % specks.length]!)
  if (blades) for (let i = 0; i < BLADES; i++) drawBlade(pen, blades[i % blades.length]!)
  if (!joints) return canvas
  const step = joints.every * PIXELS_PER_CELL
  pen.fillStyle = joints.color
  for (let at = 0, row = 0; at < SIZE; at += step, row++) {
    pen.fillRect(0, at, SIZE, 2)
    if (!joints.staggered) pen.fillRect(at, 0, 2, SIZE)
    else for (let x = (row % 4) * PIXELS_PER_CELL; x < SIZE; x += PIXELS_PER_CELL * 4) pen.fillRect(x, at, 2, step)
  }
  return canvas
}

const textures = new Map<Ground, THREE.Texture>()

const textureOf = (kind: Ground) => {
  const known = textures.get(kind)
  if (known) return known
  const texture = new THREE.CanvasTexture(paint(LOOKS[kind]))
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.setScalar(1 / CELLS)
  texture.anisotropy = 4
  textures.set(kind, texture)
  return texture
}

const NOISE = `
  float scatter(vec2 cell) {
    vec3 mixed = fract(vec3(cell.xyx) * 0.1031);
    mixed += dot(mixed, mixed.yzx + 33.33);
    return fract((mixed.x + mixed.y) * mixed.z);
  }
  float noise(vec2 at) {
    vec2 cell = floor(at);
    vec2 t = fract(at);
    t = t * t * (3.0 - 2.0 * t);
    return mix(mix(scatter(cell), scatter(cell + vec2(1.0, 0.0)), t.x), mix(scatter(cell + vec2(0.0, 1.0)), scatter(cell + 1.0), t.x), t.y);
  }`

export const surfaceMaterial = (kind: Ground): THREE.MeshLambertMaterial => {
  const material = new THREE.MeshLambertMaterial({ map: textureOf(kind) })
  material.customProgramCacheKey = () => 'surface'
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${NOISE}`).replace(
      '#include <map_fragment>',
      `#include <map_fragment>
        vec2 at = vMapUv * ${CELLS}.0;
        // Wide patches, which hide that the texture repeats.
        diffuseColor.rgb *= 0.86 + 0.18 * noise(at * 0.23) + 0.1 * noise(at * 0.71 + 40.0);`,
    )
  }
  return material
}
