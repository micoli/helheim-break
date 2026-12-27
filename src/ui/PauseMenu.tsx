import { useState } from 'react'
import { Button, ConfirmDialog, Heading, Stack, Text } from '../design/index.ts'
import type { View } from '../game/play.ts'
import { T } from '../i18n/texts.ts'
import type { Speaker } from '../sound/speaker.ts'
import { CombinationList } from './CombinationList.tsx'
import { ItemList } from './ItemList.tsx'
import { WornList } from './WornList.tsx'

interface Props {
  view: View
  speaker: Speaker
  isTrial: boolean
  onResume: () => void
  onGiveUp: () => void
  onQuit: () => void
}

export const PauseMenu = ({ view, speaker, isTrial, onResume, onGiveUp, onQuit }: Props) => {
  const [muted, setMuted] = useState(speaker.muted)
  const toggle = () => {
    speaker.mute(!muted)
    setMuted(!muted)
  }
  const resume = () => {
    speaker.wake()
    onResume()
  }
  return (
    <div className="overlay paused">
      <Heading>{T.paused}</Heading>
      <Stack className="buttons" row gap={3}>
        <Button look="primary" onClick={resume}>
          {T.resume}
        </Button>
        <Button onClick={toggle}>{muted ? T.sound : T.mute}</Button>
        <Button onClick={onQuit}>{isTrial ? T.quit : T.saveAndQuit}</Button>
        {!isTrial && (
          <ConfirmDialog
            trigger={<Button look="danger">{T.giveUp}</Button>}
            title={T.giveUpAsk}
            text={T.giveUpWarning}
            confirmLabel={T.giveUp}
            cancelLabel={T.keepFighting}
            onConfirm={onGiveUp}
          />
        )}
      </Stack>
      {!isTrial && (
        <Text tone="soft" size="small">
          {T.saveNote}
        </Text>
      )}
      <Stack className="pause-hero" gap={4}>
        <WornList equipment={view.equipment} weapon={view.weapon} />
        <ItemList items={view.items} shield={view.shield} />
        <CombinationList />
      </Stack>
    </div>
  )
}
