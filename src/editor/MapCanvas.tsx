import { type MouseEvent, type PointerEvent, useEffect, useRef, useState } from 'react'
import { distance, type Point } from '../shared/geometry/polygon.ts'
import type { RoomJson } from '../shared/room/schema.ts'
import { draw } from './draw.ts'
import { boundsOf, snapped } from './edits.ts'
import { isShape, pick, pointsIn, type Selection } from './elements.ts'
import { isDragged, type Tool } from './tools.ts'
import { fitted, mapPoint, type View, zoomedAt } from './view.ts'

interface Props {
  json: RoomJson
  // Another room to fit in the view when it changes.
  opened: number
  selection: Selection | null
  tool: Tool
  step: number
  onSelect: (selection: Selection | null) => void
  // `part` is the dragged corner, absent when the element moves whole; `continuing` when it goes on with the same drag.
  onMove: (dx: number, dy: number, part: number | undefined, continuing: boolean) => void
  onDraw: (a: Point, b: Point) => void
  onPlace: (at: Point) => void
  onCorner: (at: Point) => void
}

type Drag =
  | { kind: 'pan'; x: number; y: number }
  | { kind: 'draw'; a: Point; b: Point }
  | { kind: 'move'; from: Point; part?: number; dx: number; dy: number; begun: boolean }

const HANDLE = 0.35

export const MapCanvas = ({ json, opened, selection, tool, step, onSelect, onMove, onDraw, onPlace, onCorner }: Props) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [view, setView] = useState<View>({ zoom: 20, x: 20, y: 20 })
  const [drag, setDrag] = useState<Drag | null>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const element = canvas.current!
    const observer = new ResizeObserver(() => setSize({ width: element.clientWidth, height: element.clientHeight }))
    observer.observe(element)
    const wheel = (event: WheelEvent) => {
      event.preventDefault()
      const { left, top } = element.getBoundingClientRect()
      setView((current) => zoomedAt(current, Math.exp(-event.deltaY * 0.002), event.clientX - left, event.clientY - top))
    }
    element.addEventListener('wheel', wheel, { passive: false })
    return () => {
      observer.disconnect()
      element.removeEventListener('wheel', wheel)
    }
  }, [])

  useEffect(() => {
    if (!size.width) return
    const { left, top, ...area } = boundsOf(json)
    const fit = fitted(area, size)
    setView({ ...fit, x: fit.x - left * fit.zoom, y: fit.y - top * fit.zoom })
  }, [opened, size.width, size.height])

  useEffect(() => {
    const element = canvas.current!
    element.width = size.width * devicePixelRatio
    element.height = size.height * devicePixelRatio
  }, [size])

  useEffect(() => {
    if (size.width) draw(canvas.current!, { json, selection, view, ghost: drag?.kind === 'draw' ? drag : null })
  })

  const at = (event: MouseEvent): Point => {
    const { left, top } = canvas.current!.getBoundingClientRect()
    return mapPoint(view, event.clientX - left, event.clientY - top)
  }
  const cornerAt = (point: Point): number | undefined => {
    if (!selection || !isShape(selection.list)) return undefined
    const part = pointsIn(json, selection).findIndex((corner) => distance(corner, point) < HANDLE)
    return part < 0 ? undefined : part
  }

  const down = (event: PointerEvent) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    const point = at(event)
    if (event.button || event.altKey) return setDrag({ kind: 'pan', x: event.clientX, y: event.clientY })
    if (tool !== 'select') {
      const start = snapped(point, step)
      return isDragged(tool) ? setDrag({ kind: 'draw', a: start, b: start }) : onPlace(start)
    }
    const part = cornerAt(point)
    if (part !== undefined) return setDrag({ kind: 'move', from: point, part, dx: 0, dy: 0, begun: false })
    const picked = pick(json, point)
    onSelect(picked)
    setDrag(picked ? { kind: 'move', from: point, dx: 0, dy: 0, begun: false } : { kind: 'pan', x: event.clientX, y: event.clientY })
  }

  const move = (event: PointerEvent) => {
    if (!drag) return
    if (drag.kind === 'pan') {
      setView((current) => ({ ...current, x: current.x + event.clientX - drag.x, y: current.y + event.clientY - drag.y }))
      return setDrag({ ...drag, x: event.clientX, y: event.clientY })
    }
    const point = at(event)
    if (drag.kind === 'draw') return setDrag({ ...drag, b: snapped(point, step) })
    const { x: dx, y: dy } = snapped({ x: point.x - drag.from.x, y: point.y - drag.from.y }, step)
    if (dx === drag.dx && dy === drag.dy) return
    onMove(dx - drag.dx, dy - drag.dy, drag.part, drag.begun)
    setDrag({ ...drag, dx, dy, begun: true })
  }

  const up = () => {
    if (drag?.kind === 'draw') onDraw(drag.a, drag.b)
    setDrag(null)
  }

  return (
    <canvas
      ref={canvas}
      className={`map ${tool}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onDoubleClick={(event) => tool === 'select' && onCorner(snapped(at(event), step / 2))}
      onContextMenu={(event) => event.preventDefault()}
    />
  )
}
