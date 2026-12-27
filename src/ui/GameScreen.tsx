import { useEffect, useRef, useState } from 'react'
import { Play, type PlayOptions } from '../game/play.ts'
import { PlayView } from './PlayView.tsx'

interface Props extends PlayOptions {
  // Given by this run so far.
  ashes: number
  onAgain: () => void
  onQuit: () => void
}

export const GameScreen = ({ run, rooms, speaker, isTrial, ashes, onHalt, onFloorWon, onAgain, onQuit }: Props) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [play, setPlay] = useState<Play | null>(null)

  useEffect(() => {
    const created = new Play(canvas.current!, { run, rooms, speaker, isTrial, onHalt, onFloorWon })
    setPlay(created)
    if (import.meta.env.DEV) Object.assign(window, { play: created })
    return () => created.dispose()
  }, [run, rooms, speaker, isTrial, onHalt, onFloorWon])

  return (
    <div className="game">
      <canvas ref={canvas} />
      {play && <PlayView play={play} speaker={speaker} isTrial={isTrial} ashes={ashes} onAgain={onAgain} onQuit={onQuit} />}
    </div>
  )
}
