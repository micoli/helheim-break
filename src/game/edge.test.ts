import { describe, expect, it } from 'vitest'
import { type Box, type Edge, markOf, type Projected } from './edge.ts'

const MARGIN = 20
const box = (left: number, top: number, width: number, height: number): Box => ({ left, top, right: left + width, bottom: top + height })
const screenOf = (width: number, height: number, zones: Box[] = []): Edge => {
  const screen = box(0, 0, width, height)
  return { screen, bounds: screen, zones, margin: MARGIN }
}
const at = (x: number, y: number, w = 1): Projected => ({ x: x * w, y: y * w, w })
const HERO = at(0, 0)

const UPRIGHT = screenOf(375, 812, [
  box(16, 12, 172, 70),
  box(230, 12, 75, 42),
  box(317, 10, 44, 44),
  box(40, 660, 112, 112),
  box(259, 696, 98, 98),
  box(175, 718, 70, 70),
  box(261, 612, 70, 70),
])
const SIDEWAYS = screenOf(812, 375, [
  box(16, 12, 260, 70),
  box(370, 12, 75, 42),
  box(754, 10, 44, 44),
  box(40, 223, 112, 112),
  box(696, 259, 98, 98),
  box(612, 281, 70, 70),
  box(698, 175, 70, 70),
])

describe('the mark of an enemy', () => {
  it('is missing while they are in view', () => {
    expect(markOf(HERO, at(0.5, -0.5), UPRIGHT)).toBeNull()
    expect(markOf(HERO, at(0.99, 0.99, 30), UPRIGHT)).toBeNull()
  })

  it('shows as soon as they are just outside', () => {
    expect(markOf(HERO, at(1.01, 0), screenOf(800, 400))).toEqual({ x: 780, y: 200, angle: 0 })
  })

  it('sits on the edge crossed by the line from the hero to them', () => {
    const edge = screenOf(800, 400)
    expect(markOf(HERO, at(0, 3), edge)).toMatchObject({
      x: expect.closeTo(400),
      y: expect.closeTo(20),
      angle: expect.closeTo(-Math.PI / 2),
    })
    expect(markOf(HERO, at(-3, 0), edge)).toMatchObject({ x: expect.closeTo(20), y: expect.closeTo(200) })
    expect(markOf(at(0.5, 0), at(0.5, -4), edge)).toMatchObject({ x: expect.closeTo(600), y: expect.closeTo(380) })
  })

  it('points the right way when they are behind the camera', () => {
    // Below the screen and to the right, which the division by `w` would turn upside down.
    const mark = markOf(HERO, { x: 1, y: -8, w: -1 }, screenOf(400, 400))!
    expect(mark.y).toBeCloseTo(380)
    expect(mark.x).toBeGreaterThan(200)
  })

  it('stays out of the notch', () => {
    const edge = { ...screenOf(800, 400), bounds: box(50, 0, 700, 380) }
    expect(markOf(HERO, at(-2, 0), edge)!.x).toBeCloseTo(70)
    expect(markOf(HERO, at(0, -2), edge)!.y).toBeCloseTo(360)
  })

  it('stops before a button', () => {
    const edge = screenOf(800, 400, [box(700, 150, 60, 100)])
    expect(markOf(HERO, at(2, 0), edge)!.x).toBeCloseTo(680)
  })

  it('leaves the display the hero stands under', () => {
    const edge = screenOf(800, 400, [box(300, 10, 200, 50), box(200, 50, 400, 40)])
    const hero = at(0, 0.7)
    expect(markOf(hero, at(0, 3), edge)!.y).toBeCloseTo(110)
    expect(markOf(hero, at(0, -3), edge)!.y).toBeCloseTo(380)
  })

  it.each([
    ['upright', UPRIGHT],
    ['sideways', SIDEWAYS],
  ])('is whole and never under a button on a phone %s, wherever the hero is', (_, edge) => {
    const reaches = edge.zones.map(({ left, top, right, bottom }) => ({
      left: left - MARGIN + 0.01,
      top: top - MARGIN + 0.01,
      right: right + MARGIN - 0.01,
      bottom: bottom + MARGIN - 0.01,
    }))
    const { right, bottom } = edge.screen
    const faults: string[] = []
    for (const hx of [-0.8, -0.4, 0, 0.4, 0.8]) {
      for (const hy of [-0.6, -0.3, 0, 0.3, 0.6, 0.8]) {
        for (let degrees = 0; degrees < 360; degrees += 3) {
          const angle = (degrees * Math.PI) / 180
          const { x, y } = markOf(at(hx, hy), at(Math.cos(angle) * 5, Math.sin(angle) * 5), edge)!
          const isWhole = Math.min(x, y, right - x, bottom - y) > MARGIN - 0.01
          const isCovering = reaches.some((zone) => x > zone.left && x < zone.right && y > zone.top && y < zone.bottom)
          if (!isWhole || isCovering) faults.push(`${hx} ${hy} ${degrees}`)
        }
      }
    }
    expect(faults).toEqual([])
  })
})
