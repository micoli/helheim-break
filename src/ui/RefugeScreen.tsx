import { useState } from 'react'
import { Button, Heading, Stack } from '../design/index.ts'
import type { Trouble } from '../game/profileStore.ts'
import { T } from '../i18n/texts.ts'
import type { DialogueId } from '../shared/story/dialogues.ts'
import { waitingFor } from '../shared/story/story.ts'
import type { Profile } from '../shared/world/profile.ts'
import type { Run } from '../shared/world/run.ts'
import { AshesHeld } from './AshesHeld.tsx'
import { ComfortShop } from './ComfortShop.tsx'
import { DialogueScene } from './DialogueScene.tsx'
import { GiftShop } from './GiftShop.tsx'
import { NewsBoard } from './NewsBoard.tsx'
import { ProfileExport } from './ProfileExport.tsx'
import { ProfileImport } from './ProfileImport.tsx'
import { RefugeHearth, type RefugePlace } from './RefugeHearth.tsx'
import { RefugeScene } from './RefugeScene.tsx'
import { ScrollScreen } from './ScrollScreen.tsx'
import { UnlockShop } from './UnlockShop.tsx'

interface Props {
  profile: Profile
  // What went wrong with the one of the device.
  trouble: Trouble | null
  saved: Run | null
  onChange: (edit: (profile: Profile) => Profile) => void
  onTold: (id: DialogueId) => void
  onPrepare: () => void
  onResume: () => void
  onQuit: () => void
}

export const RefugeScreen = ({ profile, trouble, saved, onChange, onTold, onPrepare, onResume, onQuit }: Props) => {
  const [place, setPlace] = useState<RefugePlace | null>(null)
  const [talk, setTalk] = useState<DialogueId | null>(null)
  // Closing the game right after a victory loses no conclusion.
  const dialogue = waitingFor(profile, 'ending') ?? talk
  const visit = (next: RefugePlace) => {
    setPlace(next)
    if (next !== 'profile') setTalk(waitingFor(profile, next))
  }
  const closeDialogue = () => {
    if (dialogue) onTold(dialogue)
    if (dialogue === talk) setTalk(null)
  }
  if (dialogue)
    return (
      <main className="refuge">
        <RefugeScene />
        <DialogueScene key={dialogue} id={dialogue} onDone={closeDialogue} />
      </main>
    )
  if (!place)
    return (
      <RefugeHearth
        profile={profile}
        trouble={trouble}
        saved={saved}
        onGo={visit}
        onPrepare={onPrepare}
        onResume={onResume}
        onQuit={onQuit}
      />
    )
  const back = (
    <Button look="primary" onClick={() => setPlace(null)}>
      {T.backToHearth}
    </Button>
  )
  const { title, note } = T.places[place]
  return (
    <ScrollScreen key={place} title={title} subtitle={note} actions={back}>
      {(place === 'keeper' || place === 'smith') && (
        <div className="ashes-line">
          <AshesHeld ashes={profile.ashes} />
        </div>
      )}
      {place === 'keeper' && <GiftShop profile={profile} onChange={onChange} />}
      {place === 'smith' && (
        <>
          <UnlockShop profile={profile} onChange={onChange} />
          <Stack gap={3}>
            <Heading level={2} look="heading">
              {T.comfortsTitle}
            </Heading>
            <ComfortShop profile={profile} onChange={onChange} />
          </Stack>
        </>
      )}
      {place === 'ratatoskr' && <NewsBoard facts={profile.facts} />}
      {place === 'profile' && (
        <>
          <ProfileExport profile={profile} />
          <ProfileImport current={profile} onImport={(imported) => onChange(() => imported)} />
        </>
      )}
    </ScrollScreen>
  )
}
