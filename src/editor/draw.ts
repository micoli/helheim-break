import type { Point } from '../shared/geometry/polygon.ts'
import { chestFootprint, type Door, footprint, inwardsOf, pointOf, type Space, spaceOf } from '../shared/room/compile.ts'
import type { RoomJson } from '../shared/room/schema.ts'
import { pointsIn, type Selection } from './elements.ts'
import type { View } from './view.ts'

const COLOURS = {
  back: '#17151e',
  grid: '#24212e',
  floor: '#6f6250',
  wall: '#b9b2c9',
  low: '#6c6680',
  pit: '#0b0a10',
  block: '#877f97',
  prop: '#b98a4f',
  chest: '#ffc46b',
  door: '#ffd166',
  spawn: '#ff6a4a',
  entry: '#5fc8ff',
  selected: '#ffffff',
}

export interface Picture {
  json: RoomJson
  selection: Selection | null
  view: View
  ghost: { a: Point; b: Point } | null
}

const trace = (pen: CanvasRenderingContext2D, points: Point[], closed = true) => {
  pen.beginPath()
  for (const { x, y } of points) pen.lineTo(x, y)
  if (closed) pen.closePath()
}

const fill = (pen: CanvasRenderingContext2D, points: Point[], color: string) => {
  trace(pen, points)
  pen.fillStyle = color
  pen.fill()
}

const line = (pen: CanvasRenderingContext2D, points: Point[], color: string, width: number) => {
  trace(pen, points, false)
  pen.strokeStyle = color
  pen.lineWidth = width
  pen.stroke()
}

const disc = (pen: CanvasRenderingContext2D, { x, y }: Point, radius: number, color: string, text: string) => {
  pen.beginPath()
  pen.arc(x, y, radius, 0, Math.PI * 2)
  pen.fillStyle = color
  pen.fill()
  pen.fillStyle = COLOURS.back
  pen.font = `700 ${radius * 1.2}px system-ui`
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  pen.fillText(text, x, y + radius * 0.08)
}

const drawGrid = (pen: CanvasRenderingContext2D, view: View, width: number, height: number) => {
  pen.beginPath()
  for (let x = Math.floor(-view.x / view.zoom); x <= (width - view.x) / view.zoom; x++) {
    pen.moveTo(x, -view.y / view.zoom)
    pen.lineTo(x, (height - view.y) / view.zoom)
  }
  for (let y = Math.floor(-view.y / view.zoom); y <= (height - view.y) / view.zoom; y++) {
    pen.moveTo(-view.x / view.zoom, y)
    pen.lineTo((width - view.x) / view.zoom, y)
  }
  pen.strokeStyle = COLOURS.grid
  pen.lineWidth = 1 / view.zoom
  pen.stroke()
}

const drawDoor = (pen: CanvasRenderingContext2D, { a, b, centre, inwards }: Door) => {
  line(pen, [a, b], COLOURS.door, 0.35)
  line(pen, [centre, { x: centre.x + inwards.x, y: centre.y + inwards.y }], COLOURS.door, 0.08)
}

const borderOf = (json: RoomJson, { list, index }: Selection): Point[] | null => {
  if (list === 'props') return footprint(json.props[index]!)
  return list === 'chest' && json.chest ? chestFootprint(json.chest) : null
}

const drawSelection = (pen: CanvasRenderingContext2D, json: RoomJson, selection: Selection, zoom: number) => {
  const points = pointsIn(json, selection)
  const border = borderOf(json, selection) ?? points
  if (border.length > 1) line(pen, [...border, border[0]!], COLOURS.selected, 2 / zoom)
  for (const { x, y } of points) {
    pen.fillStyle = COLOURS.selected
    pen.fillRect(x - 4 / zoom, y - 4 / zoom, 8 / zoom, 8 / zoom)
  }
}

// The side the player sees the room from: walls there are cut low.
const drawViewer = (pen: CanvasRenderingContext2D, width: number, height: number) => {
  pen.fillStyle = COLOURS.wall
  pen.font = '12px system-ui'
  pen.textAlign = 'right'
  pen.fillText('👁 seen from this corner ↖', width - 12, height - 14)
}

const drawSpace = (pen: CanvasRenderingContext2D, { floors, pits, blocks, props, outline, doors }: Space) => {
  for (const points of floors) fill(pen, points, COLOURS.floor)
  for (const points of pits) fill(pen, points, COLOURS.pit)
  for (const points of blocks) fill(pen, points, COLOURS.block)
  for (const points of props) fill(pen, points, COLOURS.prop)
  for (const edge of outline) {
    const { x, y } = inwardsOf(floors, edge)
    line(pen, [edge.a, edge.b], x + y > 0.1 ? COLOURS.wall : COLOURS.low, x + y > 0.1 ? 0.28 : 0.14)
  }
  for (const door of doors) drawDoor(pen, door)
}

export const draw = (canvas: HTMLCanvasElement, { json, selection, view, ghost }: Picture): void => {
  const pen = canvas.getContext('2d')!
  const [width, height] = [canvas.width / devicePixelRatio, canvas.height / devicePixelRatio]
  pen.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
  pen.fillStyle = COLOURS.back
  pen.fillRect(0, 0, width, height)
  pen.save()
  pen.translate(view.x, view.y)
  pen.scale(view.zoom, view.zoom)
  drawGrid(pen, view, width, height)
  drawSpace(pen, spaceOf(json))
  if (json.chest) fill(pen, chestFootprint(json.chest), COLOURS.chest)
  json.spawns.forEach((spawn, i) => disc(pen, pointOf(spawn), 0.42, COLOURS.spawn, String(i + 1)))
  disc(pen, pointOf(json.entry), 0.45, COLOURS.entry, 'E')
  if (selection) drawSelection(pen, json, selection, view.zoom)
  if (ghost) {
    pen.strokeStyle = COLOURS.selected
    pen.lineWidth = 2 / view.zoom
    pen.strokeRect(ghost.a.x, ghost.a.y, ghost.b.x - ghost.a.x, ghost.b.y - ghost.a.y)
  }
  pen.restore()
  drawViewer(pen, width, height)
}
