import { Alert, Button, Heading, type IconName, Stack, Text, Tile } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import type { Run } from '../shared/world/run.ts'
import { AshesHeld } from './AshesHeld.tsx'
import { InstallInvite } from './InstallInvite.tsx'
import { placeOfRun } from './placeText.ts'
import { RefugeScene } from './RefugeScene.tsx'

export const REFUGE_PLACES = ['gifts', 'unlocks', 'profile'] as const
export type RefugePlace = (typeof REFUGE_PLACES)[number]

const ICONS: Record<RefugePlace, IconName> = { gifts: 'ashes', unlocks: 'chest', profile: 'scroll' }

interface Props {
  ashes: number
  isSetAside: boolean
  saved: Run | null
  onGo: (place: RefugePlace) => void
  onPrepare: () => void
  onResume: () => void
  onQuit: () => void
}

export const RefugeHearth = ({ ashes, isSetAside, saved, onGo, onPrepare, onResume, onQuit }: Props) => (
  <main className="refuge">
    <RefugeScene />
    <div className="refuge-body">
      <Stack className="refuge-title" gap={1}>
        <Heading level={1} look="title">
          {T.refuge}
        </Heading>
        <Text tone="soft">{T.refugeNote}</Text>
        <AshesHeld ashes={ashes} />
      </Stack>
      <Stack className="refuge-places" gap={3}>
        {isSetAside && (
          <Alert tone="warning" title={T.setAside}>
            {T.setAsideNote}
          </Alert>
        )}
        <div className="refuge-tiles">
          {REFUGE_PLACES.map((place) => (
            <Tile key={place} icon={ICONS[place]} title={T.places[place].title} text={T.places[place].hint} onClick={() => onGo(place)} />
          ))}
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
