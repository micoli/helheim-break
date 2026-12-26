import type * as THREE from 'three'

const SHARPEST = 2
const COARSEST = 1
const FRAMES = 60
const SLOW = 1 / 50
const FAST = 1 / 58

// Draws fewer pixels on a machine that cannot keep up, and more again once it can.
export class Resolution {
  private readonly renderer: THREE.WebGLRenderer
  private readonly most = Math.min(devicePixelRatio, SHARPEST)
  private ratio = this.most
  private frames = 0
  private total = 0
  // Going back up too soon would swing between two sizes.
  private patience = 4
  // The mean frame before the last cut, to tell whether it helped.
  private before: number | null = null
  private isUseless = false

  constructor(renderer: THREE.WebGLRenderer) {
    this.renderer = renderer
    renderer.setPixelRatio(this.ratio)
  }

  measure(seconds: number): void {
    // A pause, not a slow frame.
    if (seconds > 0.25) return
    this.frames++
    this.total += seconds
    if (this.frames < FRAMES) return
    const mean = this.total / this.frames
    this.frames = 0
    this.total = 0
    if (this.before !== null && mean > this.before * 0.95) {
      // Something else than the pixels is slow.
      this.isUseless = true
      this.before = null
      return this.set(this.most)
    }
    this.before = null
    if (this.isUseless) return
    if (mean > SLOW && this.ratio > COARSEST) {
      this.patience = 10
      this.before = mean
      return this.set(this.ratio * 0.75)
    }
    if (mean > FAST || --this.patience > 0) return
    this.patience = 6
    this.set(this.ratio * 1.1)
  }

  private set(ratio: number): void {
    const next = Math.max(COARSEST, Math.min(this.most, ratio))
    if (next === this.ratio) return
    this.ratio = next
    this.renderer.setPixelRatio(next)
  }
}
