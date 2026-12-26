import { type PointerEvent, useEffect, useRef, useState } from 'react'
import type { Point } from '../shared/geometry/polygon.ts'

const REACH = 52
const DEAD = 0.18

interface Held {
  pointer: number
  // Where the thumb landed, which becomes the centre.
  from: Point
  by: Point
}

export const Stick = ({ onSteer }: { onSteer: (stick: Point) => void }) => {
  const [held, setHeld] = useState<Held | null>(null)
  const steer = useRef(onSteer)
  steer.current = onSteer
  useEffect(() => () => steer.current({ x: 0, y: 0 }), [])

  const placeOf = ({ clientX, clientY }: PointerEvent): Point => ({ x: clientX, y: clientY })
  const down = (event: PointerEvent) => {
    if (held) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setHeld({ pointer: event.pointerId, from: placeOf(event), by: { x: 0, y: 0 } })
  }
  const move = (event: PointerEvent) => {
    if (held?.pointer !== event.pointerId) return
    const at = placeOf(event)
    const [dx, dy] = [at.x - held.from.x, at.y - held.from.y]
    const length = Math.hypot(dx, dy)
    const share = Math.min(1, length / REACH)
    const by = length ? { x: (dx / length) * share, y: (dy / length) * share } : { x: 0, y: 0 }
    // The centre trails a thumb that strays too far.
    const from = length > REACH ? { x: at.x - by.x * REACH, y: at.y - by.y * REACH } : held.from
    setHeld({ ...held, from, by })
    onSteer(share < DEAD ? { x: 0, y: 0 } : { x: by.x, y: -by.y })
  }
  const up = (event: PointerEvent) => {
    if (held?.pointer !== event.pointerId) return
    setHeld(null)
    onSteer({ x: 0, y: 0 })
  }

  return (
    <div className="stick" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <div data-keep-clear className={`base ${held ? 'held' : ''}`} style={held ? { left: held.from.x, top: held.from.y } : undefined}>
        <i style={{ transform: `translate(${(held?.by.x ?? 0) * REACH}px, ${(held?.by.y ?? 0) * REACH}px)` }} />
      </div>
    </div>
  )
}
