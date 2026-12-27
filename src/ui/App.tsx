import { useCallback, useEffect, useMemo, useState } from 'react'
import { askPersistence } from '../game/profileStore.ts'
import { loadRun, saveRun } from '../game/save.ts'
import { T } from '../i18n/texts.ts'
import { ROOMS } from '../shared/room/rooms.ts'
import type { RoomJson } from '../shared/room/schema.ts'
import type { DialogueId } from '../shared/story/dialogues.ts'
import { tell } from '../shared/story/story.ts'
import { CLASS_NAMES } from '../shared/world/classes.ts'
import { type Draft, draftSchema } from '../shared/world/draft.ts'
import type { Ending } from '../shared/world/facts.ts'
import { creditFloor, earnedIn, endRun, startFrom } from '../shared/world/profile.ts'
import type { ArmedPurchase } from '../shared/world/purchase.ts'
import { buyHeal, climb, placePoints, type Run, startRun } from '../shared/world/run.ts'
import { buyOffer, redrawOffers, upgradePiece } from '../shared/world/shop.ts'
import type { Foe } from '../shared/world/state.ts'
import { UNLOCK_IDS, weaponsOf } from '../shared/world/unlocks.ts'
import { Speaker } from '../sound/speaker.ts'
import { goFullscreen } from './fullscreen.ts'
import { GameScreen } from './GameScreen.tsx'
import { HaltScreen } from './HaltScreen.tsx'
import { PreparationScreen } from './PreparationScreen.tsx'
import { RefugeScreen } from './RefugeScreen.tsx'
import { SettingsScreen } from './SettingsScreen.tsx'
import { TitleScreen } from './TitleScreen.tsx'
import { useProfile } from './useProfile.ts'

interface Session {
  run: Run
  rooms: readonly RoomJson[]
  isTrial: boolean
}

const asked = new URLSearchParams(location.search)
const isTrial = asked.has('try')
// A trial skips the preparation of a run, where both are chosen: `?try&class=scout&weapon=sword`.
const trialClass = CLASS_NAMES.find((name) => name === asked.get('class')) ?? 'berserker'
const trialWeapons = weaponsOf(trialClass, UNLOCK_IDS)
const trialWeapon = trialWeapons.find((name) => name === asked.get('weapon')) ?? trialWeapons[0]!
const trialPurchase = { class: trialClass, weapon: trialWeapon, worn: [] }
const newSeed = () => Math.floor(Math.random() * 2 ** 32)

const trialOf = ({ room, floor }: Draft): Session => {
  const run = startRun(newSeed(), ROOMS, trialPurchase, { unlocks: UNLOCK_IDS })
  return { run: { ...run, rooms: [room.id], floor }, rooms: [room], isTrial: true }
}

export const App = () => {
  const speaker = useMemo(() => new Speaker(), [])
  const [session, setSession] = useState<Session | null>(null)
  const [screen, setScreen] = useState<'title' | 'settings' | 'refuge' | 'preparation'>('title')
  const { profile, trouble, change } = useProfile()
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
    if (!next.isTrial) askPersistence()
    setSession(next)
  }
  const goTo = (next: typeof screen) => {
    setSession(null)
    setScreen(next)
  }
  const start = (purchase: ArmedPurchase, stretch: number) => {
    if (saved) conclude(saved, 'abandoned', null)
    play({ run: startRun(newSeed(), ROOMS, purchase, startFrom(profile, stretch)), rooms: ROOMS, isTrial: false })
  }
  const startTrial = () => draft && play(trialOf(draft))
  const begin = isTrial ? startTrial : () => goTo('refuge')
  const goOn = useCallback((run: Run) => {
    saveRun(run)
    setSession((current) => current && { ...current, run })
  }, [])
  const creditWon = useCallback((run: Run) => change((current) => creditFloor(current, run)), [change])
  const conclude = useCallback(
    (run: Run, ending: Ending, slainBy: Foe | null) => change((current) => endRun(current, run, ending, slainBy)),
    [change],
  )
  const markTold = (id: DialogueId) => change((current) => tell(current, id))
  const saved = !session && !isTrial ? loadRun(ROOMS) : null

  const resume = () => saved && play({ run: saved, rooms: ROOMS, isTrial: false })

  if (!session && screen === 'preparation')
    return <PreparationScreen profile={profile} saved={saved} onStart={start} onBack={() => goTo('refuge')} />
  if (!session && screen === 'refuge')
    return (
      <RefugeScreen
        profile={profile}
        trouble={trouble}
        saved={saved}
        onChange={(edit) => {
          speaker.wake()
          change(edit)
          speaker.play('reward')
        }}
        onTold={markTold}
        onPrepare={() => goTo('preparation')}
        onResume={resume}
        onQuit={() => goTo('title')}
      />
    )
  if (!session && screen === 'settings') return <SettingsScreen speaker={speaker} onBack={() => goTo('title')} />
  if (!session) {
    return (
      <TitleScreen
        saved={saved}
        startLabel={isTrial ? T.start : T.enterRefuge}
        message={message}
        canStart={!isTrial || !!draft}
        onStart={begin}
        onResume={resume}
        onSettings={() => {
          speaker.wake()
          goTo('settings')
        }}
      />
    )
  }
  const { run } = session
  const quit = () => goTo('title')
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
  return (
    <GameScreen
      key={run.rooms[0]! + run.chance.state}
      {...session}
      speaker={speaker}
      ashes={earnedIn(profile, run)}
      onHalt={goOn}
      profile={profile}
      onFloorWon={creditWon}
      onRunOver={conclude}
      onTold={markTold}
      onAgain={begin}
      onQuit={quit}
    />
  )
}
