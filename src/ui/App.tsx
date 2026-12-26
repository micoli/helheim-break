import { useCallback, useEffect, useMemo, useState } from 'react'
import { loadRun, saveRun } from '../game/save.ts'
import { T } from '../i18n/texts.ts'
import { ROOMS } from '../shared/room/rooms.ts'
import type { RoomJson } from '../shared/room/schema.ts'
import { type Draft, draftSchema } from '../shared/world/draft.ts'
import { buyHeal, climb, placePoints, type Run, startRun } from '../shared/world/run.ts'
import { WEAPON_NAMES } from '../shared/world/weapons.ts'
import { Speaker } from '../sound/speaker.ts'
import { goFullscreen } from './fullscreen.ts'
import { GameScreen } from './GameScreen.tsx'
import { HaltScreen } from './HaltScreen.tsx'
import { TitleScreen } from './TitleScreen.tsx'

interface Session {
  run: Run
  rooms: readonly RoomJson[]
  isTrial: boolean
}

const isTrial = new URLSearchParams(location.search).has('try')
// Until the first weapon is chosen, a way to try the others while developing: `?weapon=axe`.
const askedWeapon = WEAPON_NAMES.find((name) => name === new URLSearchParams(location.search).get('weapon'))
const firstWeapon = import.meta.env.DEV ? askedWeapon : undefined
const newSeed = () => Math.floor(Math.random() * 2 ** 32)

const trialOf = ({ room, floor }: Draft): Session => {
  const run = startRun(newSeed(), ROOMS, firstWeapon)
  return { run: { ...run, rooms: [room.id], floor }, rooms: [room], isTrial: true }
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
    if (!isTrial) return play({ run: startRun(newSeed(), ROOMS, firstWeapon), rooms: ROOMS, isTrial: false })
    if (draft) play(trialOf(draft))
  }
  const goOn = useCallback((run: Run) => {
    saveRun(run)
    setSession((current) => current && { ...current, run })
  }, [])
  const saved = !session && !isTrial ? loadRun(ROOMS) : null

  if (!session) {
    return (
      <TitleScreen
        saved={saved}
        message={message}
        canStart={!isTrial || !!draft}
        onStart={start}
        onResume={() => saved && play({ run: saved, rooms: ROOMS, isTrial: false })}
      />
    )
  }
  const { run } = session
  const quit = () => setSession(null)
  if (run.halt) {
    return (
      <HaltScreen
        run={run}
        onPlace={(points) => {
          speaker.play('reward')
          goOn(placePoints(run, points))
        }}
        onHeal={() => {
          speaker.play('reward')
          goOn(buyHeal(run))
        }}
        onClimb={() => {
          speaker.play('door')
          goOn(climb(run, session.rooms))
        }}
        onQuit={quit}
      />
    )
  }
  return <GameScreen key={run.rooms[0]! + run.chance.state} {...session} speaker={speaker} onHalt={goOn} onAgain={start} onQuit={quit} />
}
