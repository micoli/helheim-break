import { useEffect, useRef } from 'react'
import type { Play } from '../game/play.ts'

export const EnemyMarks = ({ play }: { play: Play }) => {
  const layer = useRef<HTMLDivElement>(null)

  useEffect(() => {
    play.markIn(layer.current)
    return () => play.markIn(null)
  }, [play])

  return <div className="marks" ref={layer} aria-hidden />
}
