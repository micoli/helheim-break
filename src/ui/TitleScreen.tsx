import { Button, Heading, Stack, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import type { Run } from '../shared/world/run.ts'
import { placeOfRun } from './placeText.ts'

interface Props {
  saved: Run | null
  startLabel: string
  message: string
  canStart: boolean
  onStart: () => void
  onResume: () => void
}

export const TitleScreen = ({ saved, startLabel, message, canStart, onStart, onResume }: Props) => (
  <main className="title">
    <Heading level={1}>{T.title}</Heading>
    <Text tone="soft">{message || T.tagline}</Text>
    <Stack className="buttons" row gap={3}>
      {saved && (
        <Button look="primary" onClick={onResume}>
          {T.resumeRun(placeOfRun(saved))}
        </Button>
      )}
      <Button look={saved ? 'secondary' : 'primary'} disabled={!canStart} onClick={onStart}>
        {startLabel}
      </Button>
    </Stack>
    <Text className="keys" tone="muted" size="small">
      {T.keys}
    </Text>
  </main>
)
