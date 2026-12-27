import * as THREE from 'three'
import { ICONS, type IconName } from '../design/foundations/icons.ts'
import type { DoorOffer } from '../shared/world/run.ts'

interface Sign {
  // An emoji, or the path of a line drawing on a 24 × 24 grid.
  icon: string | { path: string }
  color: string
}

const SIGNS: Record<DoorOffer, Sign> = {
  hacksilver: { icon: { path: ICONS.silver }, color: '#d3deea' },
  heal: { icon: '❤️', color: '#7be08a' },
  item: { icon: { path: ICONS.gem }, color: '#ffc46b' },
  boss: { icon: '💀', color: '#ff3b52' },
}

const textures = new Map<string, THREE.Texture>()

const paint = ({ icon, color }: Sign) => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const pen = canvas.getContext('2d')!
  pen.fillStyle = '#14121ae0'
  pen.strokeStyle = color
  pen.lineWidth = 7
  pen.beginPath()
  pen.arc(64, 64, 56, 0, Math.PI * 2)
  pen.fill()
  pen.stroke()
  if (typeof icon === 'string') {
    pen.font = '62px system-ui'
    pen.textAlign = 'center'
    pen.textBaseline = 'middle'
    pen.fillText(icon, 64, 70)
  } else {
    pen.setTransform(3, 0, 0, 3, 28, 28)
    pen.lineWidth = 2
    pen.lineJoin = 'round'
    pen.stroke(new Path2D(icon.path))
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

const textureOf = (key: string, sign: Sign): THREE.Texture => {
  const texture = textures.get(key) ?? paint(sign)
  textures.set(key, texture)
  return texture
}

export const iconTexture = (icon: IconName, color: string): THREE.Texture =>
  textureOf(`${icon} ${color}`, { icon: { path: ICONS[icon] }, color })

export const signOf = (offer: DoorOffer): { color: string; texture: THREE.Texture } => ({
  color: SIGNS[offer].color,
  texture: textureOf(offer, SIGNS[offer]),
})
