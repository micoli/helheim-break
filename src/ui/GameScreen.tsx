import { useEffect, useRef, useState } from 'react'
import { Play, type PlayOptions } from '../game/play.ts'
import { PlayView } from './PlayView.tsx'

interface Props extends PlayOptions {
  onAgain: () => void
  onQuit: () => void
}

export const GameScreen = ({ run, rooms, speaker, isTrial, onAgain, onQuit }: Props) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [play, setPlay] = useState<Play | null>(null)

  useEffect(() => {
    const created = new Play(canvas.current!, { run, rooms, speaker, isTrial })
    setPlay(created)
    if (import.meta.env.DEV) Object.assign(window, { play: created })
    // A phone turned upright hides the game behind a hint.
    const upright = matchMedia('(pointer: coarse) and (orientation: portrait)')
    const turn = () => upright.matches && created.pause(true)
    turn()
    upright.addEventListener('change', turn)
    return () => {
      upright.removeEventListener('change', turn)
      created.dispose()
    }
  }, [run, rooms, speaker, isTrial])

  return (
    <div className="game">
      <canvas ref={canvas} />
      {play && <PlayView play={play} speaker={speaker} isTrial={isTrial} onAgain={onAgain} onQuit={onQuit} />}
    </div>
  )
}
