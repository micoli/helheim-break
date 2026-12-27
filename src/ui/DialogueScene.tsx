import { type KeyboardEvent, useState } from 'react'
import { Button, Frame, Heading, Stack, Text } from '../design/index.ts'
import { LINES } from '../i18n/story.ts'
import { T } from '../i18n/texts.ts'
import { DIALOGUES, type DialogueId } from '../shared/story/dialogues.ts'
import { Portrait } from './Portrait.tsx'

interface Props {
  id: DialogueId
  // Once read to the end, or skipped.
  onDone: () => void
}

export const DialogueScene = ({ id, onDone }: Props) => {
  const [index, setIndex] = useState(0)
  const { voices } = DIALOGUES[id]
  const voice = voices[index]!
  const line = LINES[id][index]!
  const isLast = index === voices.length - 1
  const skipOnEscape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    onDone()
  }
  return (
    <section className="dialogue" aria-label={T.voices[voice]} onKeyDown={skipOnEscape}>
      <Frame className="dialogue-card" frame="double" size="s">
        <Portrait key={voice} voice={voice} />
        <div className="dialogue-line" aria-live="polite">
          <Heading level={2} look="label">
            {T.voices[voice]}
          </Heading>
          <Text>{line[T.locale]}</Text>
        </div>
      </Frame>
      <Stack className="dialogue-actions" row gap={3}>
        <Text tone="muted" size="small">
          {T.lineOf(index + 1, voices.length)}
        </Text>
        {!isLast && (
          <Button look="tertiary" onClick={onDone}>
            {T.skipTalk}
          </Button>
        )}
        <Button look="primary" autoFocus onClick={isLast ? onDone : () => setIndex(index + 1)}>
          {isLast ? T.endTalk : T.nextLine}
        </Button>
      </Stack>
    </section>
  )
}
