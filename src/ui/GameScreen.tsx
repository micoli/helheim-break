import { useEffect, useRef, useState } from 'react'
import { Play, type PlayOptions } from '../game/play.ts'
import { PlayView } from './PlayView.tsx'

interface Props extends PlayOptions {
  onAgain: () => void
  onQuit: () => void
}

export const GameScreen = ({ run, rooms, speaker, isTrial, onHalt, onAgain, onQuit }: Props) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [play, setPlay] = useState<Play | null>(null)

  useEffect(() => {
    const created = new Play(canvas.current!, { run, rooms, speaker, isTrial, onHalt })
    setPlay(created)
    if (import.meta.env.DEV) Object.assign(window, { play: created })
    return () => created.dispose()
  }, [run, rooms, speaker, isTrial, onHalt])

  return (
    <div className="game">
      <canvas ref={canvas} />
      {play && <PlayView play={play} speaker={speaker} isTrial={isTrial} onAgain={onAgain} onQuit={onQuit} />}
    </div>
  )
}
