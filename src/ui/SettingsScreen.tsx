import { useEffect } from 'react'
import { Button } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import type { Speaker } from '../sound/speaker.ts'
import { KeySettings } from './KeySettings.tsx'
import { ScrollScreen } from './ScrollScreen.tsx'
import { SoundSettings } from './SoundSettings.tsx'

interface Props {
  speaker: Speaker
  onBack: () => void
}

export const SettingsScreen = ({ speaker, onBack }: Props) => {
  // So that its volume can be judged.
  useEffect(() => {
    speaker.surround(1)
    return () => speaker.surround(null)
  }, [speaker])

  return (
    <ScrollScreen
      title={T.settings}
      subtitle={T.settingsNote}
      actions={
        <Button look="primary" onClick={onBack}>
          {T.back}
        </Button>
      }
    >
      <SoundSettings speaker={speaker} />
      <KeySettings />
    </ScrollScreen>
  )
}
