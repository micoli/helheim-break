import { useState } from 'react'
import { Heading, SettingRow, Slider, Stack, Switch } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import type { Speaker } from '../sound/speaker.ts'
import { CHANNELS, type Channel } from '../sound/volumes.ts'

interface Props {
  speaker: Speaker
}

export const SoundSettings = ({ speaker }: Props) => {
  const [muted, setMuted] = useState(speaker.muted)
  const [volumes, setVolumes] = useState(speaker.volumes)

  const turn = (on: boolean) => {
    speaker.wake()
    speaker.mute(!on)
    setMuted(!on)
  }
  const change = (channel: Channel, volume: number) => {
    const next = { ...volumes, [channel]: volume }
    speaker.setVolumes(next)
    setVolumes(next)
  }
  const sample = (channel: Channel) => {
    speaker.wake()
    if (channel !== 'ambience') speaker.play('hit')
  }

  return (
    <Stack className="settings" gap={3}>
      <Heading>{T.soundTitle}</Heading>
      <SettingRow label={T.soundOn} frame="chamfer">
        <Switch aria-label={T.soundOn} checked={!muted} onCheckedChange={turn} />
      </SettingRow>
      {CHANNELS.map((channel) => (
        <SettingRow key={channel} label={T.volumes[channel]} frame="chamfer" stacked>
          <Slider
            label={T.volumes[channel]}
            value={volumes[channel]}
            step={5}
            disabled={muted}
            onChange={(volume) => change(channel, volume)}
            onCommit={() => sample(channel)}
            format={(volume) => `${volume} %`}
          />
        </SettingRow>
      ))}
    </Stack>
  )
}
