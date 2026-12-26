import type { Enemy } from '../shared/world/state.ts'
import { type Edge, markOf, type Projected } from './edge.ts'

// Half the size given by the style sheet.
const MARGIN = 22
// Set on each button and display that marks must not cover.
const ZONES = '[data-keep-clear]'

const createMark = (): HTMLElement => {
  const mark = document.createElement('div')
  mark.className = 'mark'
  mark.append(document.createElement('i'), document.createElement('b'))
  return mark
}

// Marks at the edge of the screen, moved at each frame without going through React.
export class Marks {
  private layer: HTMLElement | null = null
  private readonly shown: HTMLElement[] = []

  drawIn(layer: HTMLElement | null): void {
    for (const mark of this.shown.splice(0)) mark.remove()
    this.layer = layer
  }

  update(enemies: readonly Enemy[], hero: Projected, projectedOf: (enemy: Enemy) => Projected, canvas: HTMLCanvasElement): void {
    const { layer } = this
    if (!layer || (!enemies.length && !this.shown.length)) return
    const edge = this.edgeOf(layer, canvas)
    const found = enemies.flatMap((enemy) => {
      const mark = markOf(hero, projectedOf(enemy), edge)
      return mark ? [{ ...mark, isWarning: enemy.state === 'warning' }] : []
    })
    while (this.shown.length < found.length) {
      const added = createMark()
      this.shown.push(added)
      layer.append(added)
    }
    for (const spare of this.shown.splice(found.length)) spare.remove()
    found.forEach(({ x, y, angle, isWarning }, i) => {
      const mark = this.shown[i]!
      mark.classList.toggle('warning', isWarning)
      mark.style.transform = `translate(${x - edge.bounds.left}px, ${y - edge.bounds.top}px)`
      ;(mark.firstChild as HTMLElement).style.transform = `rotate(${angle}rad)`
    })
  }

  private edgeOf(layer: HTMLElement, canvas: HTMLCanvasElement): Edge {
    const zones = [...document.querySelectorAll(ZONES)].map((zone) => zone.getBoundingClientRect())
    return {
      screen: canvas.getBoundingClientRect(),
      bounds: layer.getBoundingClientRect(),
      zones: zones.filter(({ width, height }) => width && height),
      margin: MARGIN,
    }
  }
}
