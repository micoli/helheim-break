import { Button, Heading, Stack, Text } from '../design/index.ts'
import { FILE_NAME, fileOf } from '../game/profileFile.ts'
import { T } from '../i18n/texts.ts'
import type { Profile } from '../shared/world/profile.ts'
import { download } from './download.ts'

export const ProfileExport = ({ profile }: { profile: Profile }) => (
  <Stack gap={3}>
    <Heading level={2} look="heading">
      {T.exportTitle}
    </Heading>
    <Text tone="soft" size="small">
      {T.exportNote}
    </Text>
    <Stack row>
      <Button onClick={() => download(FILE_NAME, fileOf(profile))}>{T.exportProfile}</Button>
    </Stack>
  </Stack>
)
