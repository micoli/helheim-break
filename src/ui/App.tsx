import { useEffect, useMemo, useState } from 'react'
import { loadRun } from '../game/save.ts'
import { T } from '../i18n/texts.ts'
import { ROOMS } from '../shared/room/rooms.ts'
import type { RoomJson } from '../shared/room/schema.ts'
import { type Draft, draftSchema } from '../shared/world/draft.ts'
import { FLOORS_OF_RUN, type Run, startRun } from '../shared/world/run.ts'
import { Speaker } from '../sound/speaker.ts'
import { goFullscreen } from './fullscreen.ts'
import { GameScreen } from './GameScreen.tsx'
import { TitleScreen } from './TitleScreen.tsx'

interface Session {
  run: Run
  rooms: readonly RoomJson[]
  isTrial: boolean
}

const isTrial = new URLSearchParams(location.search).has('try')
const newSeed = () => Math.floor(Math.random() * 2 ** 32)

const trialOf = ({ room, floor }: Draft): Session => {
  const depth = room.kind === 'boss' ? FLOORS_OF_RUN.length - 1 : 0
  const run = startRun(newSeed(), ROOMS)
  return { run: { ...run, rooms: [room.id], depth, floor }, rooms: [room], isTrial: true }
}

export const App = () => {
  const speaker = useMemo(() => new Speaker(), [])
  const [session, setSession] = useState<Session | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!isTrial) return
    fetch('/api/draft')
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data) => setDraft(draftSchema.parse(data)))
      .catch(() => setMessage(T.noDraft))
  }, [])

  const play = (next: Session) => {
    speaker.wake()
    goFullscreen()
    setSession(next)
  }
  const start = () => {
    if (!isTrial) return play({ run: startRun(newSeed(), ROOMS), rooms: ROOMS, isTrial: false })
    if (draft) play(trialOf(draft))
  }
  const saved = !session && !isTrial ? loadRun(ROOMS) : null

  return (
    <>
      {session ? (
        <GameScreen
          key={session.run.rooms[0]! + session.run.chance.state}
          {...session}
          speaker={speaker}
          onAgain={start}
          onQuit={() => setSession(null)}
        />
      ) : (
        <TitleScreen
          saved={saved}
          message={message}
          canStart={!isTrial || !!draft}
          onStart={start}
          onResume={() => saved && play({ run: saved, rooms: ROOMS, isTrial: false })}
        />
      )}
    </>
  )
}
