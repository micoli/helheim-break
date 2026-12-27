import * as THREE from 'three'
import { MARK } from '../shared/world/elements.ts'
import type { Mark } from '../shared/world/state.ts'
import { ELEMENT_LOOKS } from './elementLooks.ts'
import { iconTexture } from './signs.ts'

const SIZE = 0.85
const POP_SECONDS = 0.18
const FADE_SECONDS = 0.6

// The element an enemy carries, over its head: told by its drawing as much as by its colour.
export class ElementMark {
  readonly sprite = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, transparent: true }))
  private shown: Mark['element'] | null = null

  constructor(height: number) {
    this.sprite.position.y = height + 0.8
    this.sprite.renderOrder = 5
    this.sprite.visible = false
  }

  update(marks: readonly Mark[]): void {
    const mark = marks[0]
    this.sprite.visible = !!mark
    if (!mark) return
    if (mark.element !== this.shown) this.paint(mark.element)
    const pop = Math.max(0, mark.left - (MARK.seconds - POP_SECONDS)) / POP_SECONDS
    this.sprite.scale.setScalar(SIZE * (1 + pop * 0.6))
    this.sprite.material.opacity = Math.min(1, 0.35 + mark.left / FADE_SECONDS)
  }

  private paint(element: Mark['element']): void {
    const { icon, color } = ELEMENT_LOOKS[element]
    this.shown = element
    this.sprite.material.map = iconTexture(icon, color)
    this.sprite.material.needsUpdate = true
  }

  dispose(): void {
    this.sprite.material.dispose()
  }
}
