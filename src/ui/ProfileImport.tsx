import { type ChangeEvent, useRef, useState } from 'react'
import { Alert, Button, ConfirmDialog, Heading, Stack, Text } from '../design/index.ts'
import { type Reading, readFile } from '../game/profileFile.ts'
import { T } from '../i18n/texts.ts'
import type { Profile } from '../shared/world/profile.ts'
import { amount } from './figureText.ts'

interface Props {
  current: Profile
  onImport: (profile: Profile) => void
}

export const ProfileImport = ({ current, onImport }: Props) => {
  const input = useRef<HTMLInputElement>(null)
  const [reading, setReading] = useState<Reading | 'done' | null>(null)
  const read = async ({ target }: ChangeEvent<HTMLInputElement>) => {
    const file = target.files?.[0]
    if (!file) return
    setReading(readFile(await file.text().catch(() => '')))
    // So that the same file can be chosen again.
    target.value = ''
  }
  const replace = (profile: Profile) => {
    onImport(profile)
    setReading('done')
  }
  return (
    <Stack gap={3}>
      <Heading level={2} look="heading">
        {T.importTitle}
      </Heading>
      <Text tone="soft" size="small">
        {T.importNote}
      </Text>
      <Stack row>
        <Button onClick={() => input.current?.click()}>{T.chooseFile}</Button>
        <input ref={input} type="file" accept=".json,application/json" hidden onChange={read} />
      </Stack>
      {reading === 'done' && <Alert tone="success" title={T.imported} />}
      {reading && reading !== 'done' && 'problem' in reading && <Alert tone="error" title={T.importProblems[reading.problem]} />}
      {reading && reading !== 'done' && 'profile' in reading && (
        <Alert title={T.fileHolds(amount(reading.profile.ashes))}>
          <ConfirmDialog
            trigger={<Button>{T.importProfile}</Button>}
            title={T.importAsk}
            text={T.importWarning(amount(current.ashes))}
            confirmLabel={T.replace}
            cancelLabel={T.back}
            onConfirm={() => replace(reading.profile)}
          />
        </Alert>
      )}
    </Stack>
  )
}
