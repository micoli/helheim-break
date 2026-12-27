import { useState } from 'react'
import { Button, Heading, Stack } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import type { Profile } from '../shared/world/profile.ts'
import type { Run } from '../shared/world/run.ts'
import { AshesHeld } from './AshesHeld.tsx'
import { ComfortShop } from './ComfortShop.tsx'
import { GiftShop } from './GiftShop.tsx'
import { ProfileExport } from './ProfileExport.tsx'
import { ProfileImport } from './ProfileImport.tsx'
import { RefugeHearth, type RefugePlace } from './RefugeHearth.tsx'
import { ScrollScreen } from './ScrollScreen.tsx'
import { UnlockShop } from './UnlockShop.tsx'

interface Props {
  profile: Profile
  // Whether the one of the device could not be read.
  isSetAside: boolean
  saved: Run | null
  onChange: (edit: (profile: Profile) => Profile) => void
  onPrepare: () => void
  onResume: () => void
  onQuit: () => void
}

export const RefugeScreen = ({ profile, isSetAside, saved, onChange, onPrepare, onResume, onQuit }: Props) => {
  const [place, setPlace] = useState<RefugePlace | null>(null)
  if (!place)
    return (
      <RefugeHearth
        ashes={profile.ashes}
        isSetAside={isSetAside}
        saved={saved}
        onGo={setPlace}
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
      {place !== 'profile' && (
        <div className="ashes-line">
          <AshesHeld ashes={profile.ashes} />
        </div>
      )}
      {place === 'gifts' && <GiftShop profile={profile} onChange={onChange} />}
      {place === 'unlocks' && (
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
      {place === 'profile' && (
        <>
          <ProfileExport profile={profile} />
          <ProfileImport current={profile} onImport={(imported) => onChange(() => imported)} />
        </>
      )}
    </ScrollScreen>
  )
}
