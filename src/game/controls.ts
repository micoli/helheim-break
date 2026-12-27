import type { Point } from '../shared/geometry/polygon.ts'
import type { Intent } from '../shared/world/intent.ts'
import { actionOf, type KeyAction, loadKeys } from './keys.ts'
import { onGround } from './view.ts'

const MOVES: Partial<Record<KeyAction, readonly [number, number]>> = {
  up: [0, 1],
  down: [0, -1],
  left: [-1, 0],
  right: [1, 0],
}

export type Button = 'attack' | 'special' | 'dash'

// Gathers what is held on the keyboard, the mouse or the screen into one intent.
export class Controls {
  private readonly keys = loadKeys()
  // By key, since two of them may serve the same action.
  private readonly held = new Map<string, KeyAction>()
  // Kept until the next intent, so that a tap shorter than a frame still counts.
  private readonly pressed = new Set<Button>()
  private readonly listening = new AbortController()
  // Of the stick, in the directions of the screen, no longer than 1.
  private stick: Point = { x: 0, y: 0 }
  private pointer: Point | null = null
  private isAttacking = false
  private isMouseAttacking = false
  // Whether the last attack came from the mouse, which aims by itself.
  private isAimed = false

  constructor(canvas: HTMLCanvasElement, onPause: () => void) {
    const { signal } = this.listening
    window.addEventListener('keydown', (event) => this.keyDown(event, onPause), { signal })
    window.addEventListener('keyup', ({ code }) => this.held.delete(code), { signal })
    window.addEventListener('blur', () => this.release(), { signal })
    canvas.addEventListener('pointermove', (event) => this.point(event), { signal })
    canvas.addEventListener('pointerdown', (event) => this.mouseDown(event), { signal })
    window.addEventListener(
      'pointerup',
      ({ pointerType, button }) => {
        if (pointerType === 'mouse' && button === 0) this.isMouseAttacking = false
      },
      { signal },
    )
    canvas.addEventListener('contextmenu', (event) => event.preventDefault(), { signal })
  }

  private keyDown(event: KeyboardEvent, onPause: () => void): void {
    // Such as an Escape that has just closed a dialog.
    if (event.defaultPrevented) return
    const { code, repeat } = event
    const action = code === 'Escape' ? 'pause' : actionOf(this.keys, code)
    // Even unused, it would press the button that has the focus.
    if (action || code === 'Space') event.preventDefault()
    if (repeat || !action) return
    if (action === 'pause') return onPause()
    this.held.set(code, action)
    if (action === 'attack') this.isAimed = false
    if (action === 'attack' || action === 'special' || action === 'dash') this.pressed.add(action)
  }

  private point({ pointerType, clientX, clientY }: PointerEvent): void {
    if (pointerType === 'mouse') this.pointer = { x: clientX, y: clientY }
  }

  private mouseDown(event: PointerEvent): void {
    if (event.pointerType !== 'mouse') return
    this.point(event)
    if (event.button === 0) {
      this.isMouseAttacking = true
      this.isAimed = true
      this.pressed.add('attack')
    }
    if (event.button === 2) this.pressed.add('special')
  }

  steer(stick: Point): void {
    this.stick = stick
  }

  press(button: Button): void {
    if (button === 'attack') {
      this.isAttacking = true
      this.isAimed = false
    }
    this.pressed.add(button)
  }

  letGo(button: Button): void {
    if (button === 'attack') this.isAttacking = false
  }

  release(): void {
    this.held.clear()
    this.pressed.clear()
    this.stick = { x: 0, y: 0 }
    this.isAttacking = false
    this.isMouseAttacking = false
  }

  private get direction(): Point {
    if (this.stick.x || this.stick.y) return this.stick
    const keys = [...this.held.values()].flatMap((action) => (MOVES[action] ? [MOVES[action]] : []))
    const [x, y] = [keys.reduce((sum, [dx]) => sum + dx, 0), keys.reduce((sum, [, dy]) => sum + dy, 0)]
    const length = Math.max(1, Math.hypot(x, y))
    return { x: x / length, y: y / length }
  }

  // Forgets the buttons pressed since the last one.
  intent(hero: Point, groundAt: (pointer: Point) => Point | null): Intent {
    const { x, y } = this.direction
    const target = this.isAimed && this.pointer ? groundAt(this.pointer) : null
    const intent = {
      move: onGround(x, y),
      aim: target && Math.atan2(target.y - hero.y, target.x - hero.x),
      attack: this.pressed.has('attack') || this.isAttacking || this.isMouseAttacking || [...this.held.values()].includes('attack'),
      special: this.pressed.has('special'),
      dash: this.pressed.has('dash'),
    }
    this.pressed.clear()
    return intent
  }

  dispose(): void {
    this.listening.abort()
  }
}
