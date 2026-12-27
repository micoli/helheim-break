import { Alert, Button, Heading, Stack, Text, Tile } from '../design/index.ts'
import type { Trouble } from '../game/profileStore.ts'
import { T } from '../i18n/texts.ts'
import { RESIDENTS, type Resident } from '../shared/story/dialogues.ts'
import { waitingFor } from '../shared/story/story.ts'
import type { Profile } from '../shared/world/profile.ts'
import type { Run } from '../shared/world/run.ts'
import { AshesHeld } from './AshesHeld.tsx'
import { InstallInvite } from './InstallInvite.tsx'
import { Portrait } from './Portrait.tsx'
import { placeOfRun } from './placeText.ts'
import { RefugeScene } from './RefugeScene.tsx'

export type RefugePlace = Resident | 'profile'

interface Props {
  profile: Profile
  trouble: Trouble | null
  saved: Run | null
  onGo: (place: RefugePlace) => void
  onPrepare: () => void
  onResume: () => void
  onQuit: () => void
}

export const RefugeHearth = ({ profile, trouble, saved, onGo, onPrepare, onResume, onQuit }: Props) => (
  <main className="refuge">
    <RefugeScene />
    <div className="refuge-body">
      <Stack className="refuge-title" gap={1}>
        <Heading level={1} look="title">
          {T.refuge}
        </Heading>
        <Text tone="soft">{T.refugeNote}</Text>
        <AshesHeld ashes={profile.ashes} />
      </Stack>
      <Stack className="refuge-places" gap={3}>
        {trouble && (
          <Stack className="refuge-trouble" gap={3}>
            <Alert tone="warning" title={T.troubles[trouble].title}>
              {T.troubles[trouble].note}
            </Alert>
            {trouble === 'outdated' && <Button onClick={() => location.reload()}>{T.newVersionLoad}</Button>}
          </Stack>
        )}
        <div className="refuge-tiles">
          {RESIDENTS.map((resident) => (
            <Tile
              key={resident}
              icon={<Portrait voice={resident} />}
              title={T.places[resident].title}
              text={T.places[resident].hint}
              badge={waitingFor(profile, resident) ? T.hasNews : undefined}
              onClick={() => onGo(resident)}
            />
          ))}
          <Tile icon="scroll" title={T.places.profile.title} text={T.places.profile.hint} onClick={() => onGo('profile')} />
        </div>
        <InstallInvite />
      </Stack>
    </div>
    <Stack className="halt-actions" row gap={3}>
      {saved && (
        <Button look="primary" onClick={onResume}>
          {T.resumeRun(placeOfRun(saved))}
        </Button>
      )}
      <Button look={saved ? 'secondary' : 'primary'} onClick={onPrepare}>
        {T.prepare}
      </Button>
      <Button look="tertiary" onClick={onQuit}>
        {T.quit}
      </Button>
    </Stack>
  </main>
)
