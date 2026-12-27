import { useCallback, useEffect, useMemo, useState } from 'react'
import { loadRun, saveRun } from '../game/save.ts'
import { T } from '../i18n/texts.ts'
import { ROOMS } from '../shared/room/rooms.ts'
import type { RoomJson } from '../shared/room/schema.ts'
import { CLASS_NAMES, CLASSES } from '../shared/world/classes.ts'
import { type Draft, draftSchema } from '../shared/world/draft.ts'
import type { ArmedPurchase } from '../shared/world/purchase.ts'
import { buyHeal, climb, placePoints, type Run, startRun } from '../shared/world/run.ts'
import { buyOffer, redrawOffers, upgradePiece } from '../shared/world/shop.ts'
import { Speaker } from '../sound/speaker.ts'
import { goFullscreen } from './fullscreen.ts'
import { GameScreen } from './GameScreen.tsx'
import { HaltScreen } from './HaltScreen.tsx'
import { PreparationScreen } from './PreparationScreen.tsx'
import { TitleScreen } from './TitleScreen.tsx'

interface Session {
  run: Run
  rooms: readonly RoomJson[]
  isTrial: boolean
}

const asked = new URLSearchParams(location.search)
const isTrial = asked.has('try')
// A trial skips the preparation of a run, where both are chosen: `?try&class=scout&weapon=sword`.
const trialClass = CLASS_NAMES.find((name) => name === asked.get('class')) ?? 'berserker'
const { weapons } = CLASSES[trialClass]
const trialPurchase = { class: trialClass, weapon: weapons.find((name) => name === asked.get('weapon')) ?? weapons[0], worn: [] }
const newSeed = () => Math.floor(Math.random() * 2 ** 32)

const trialOf = ({ room, floor }: Draft): Session => {
  const run = startRun(newSeed(), ROOMS, trialPurchase)
  return { run: { ...run, rooms: [room.id], floor }, rooms: [room], isTrial: true }
}

export const App = () => {
  const speaker = useMemo(() => new Speaker(), [])
  const [session, setSession] = useState<Session | null>(null)
  const [isPreparing, setPreparing] = useState(false)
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
    setPreparing(false)
    setSession(next)
  }
  const prepare = () => {
    setSession(null)
    setPreparing(true)
  }
  const start = (purchase: ArmedPurchase) => play({ run: startRun(newSeed(), ROOMS, purchase), rooms: ROOMS, isTrial: false })
  const startTrial = () => draft && play(trialOf(draft))
  const begin = isTrial ? startTrial : prepare
  const goOn = useCallback((run: Run) => {
    saveRun(run)
    setSession((current) => current && { ...current, run })
  }, [])
  const saved = !session && !isTrial ? loadRun(ROOMS) : null

  if (!session && isPreparing) return <PreparationScreen saved={saved} onStart={start} onBack={() => setPreparing(false)} />
  if (!session) {
    return (
      <TitleScreen
        saved={saved}
        message={message}
        canStart={!isTrial || !!draft}
        onStart={begin}
        onResume={() => saved && play({ run: saved, rooms: ROOMS, isTrial: false })}
      />
    )
  }
  const { run } = session
  const quit = () => setSession(null)
  if (run.halt) {
    const deal = (next: Run) => {
      speaker.play('reward')
      goOn(next)
    }
    return (
      <HaltScreen
        run={run}
        onPlace={(points) => deal(placePoints(run, points))}
        onHeal={() => deal(buyHeal(run))}
        onBuy={(index) => deal(buyOffer(run, index))}
        onRedraw={() => deal(redrawOffers(run))}
        onUpgrade={(slot) => deal(upgradePiece(run, slot))}
        onClimb={() => {
          speaker.play('door')
          goOn(climb(run, session.rooms))
        }}
        onQuit={quit}
      />
    )
  }
  return <GameScreen key={run.rooms[0]! + run.chance.state} {...session} speaker={speaker} onHalt={goOn} onAgain={begin} onQuit={quit} />
}
