import * as THREE from 'three'
import type { DoorOffer } from '../shared/world/run.ts'

export const SIGNS: Record<DoorOffer, { icon: string; color: string }> = {
  attack: { icon: '⚔️', color: '#ff7a5c' },
  special: { icon: '🌀', color: '#b48cff' },
  dash: { icon: '👟', color: '#5fc8ff' },
  health: { icon: '🛡️', color: '#ffd166' },
  heal: { icon: '❤️', color: '#7be08a' },
  boss: { icon: '💀', color: '#ff3b52' },
}

const textures = new Map<DoorOffer, THREE.Texture>()

const paint = ({ icon, color }: { icon: string; color: string }) => {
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
  pen.font = '62px system-ui'
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  pen.fillText(icon, 64, 70)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export const signOf = (offer: DoorOffer): { color: string; texture: THREE.Texture } => {
  const texture = textures.get(offer) ?? paint(SIGNS[offer])
  textures.set(offer, texture)
  return { color: SIGNS[offer].color, texture }
}
