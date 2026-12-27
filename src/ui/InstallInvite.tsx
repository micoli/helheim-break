import { useSyncExternalStore } from 'react'
import { Button, Frame, Heading, Stack, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { dismissInstall, install, installWay, subscribeToInstall } from './install.ts'

export const InstallInvite = () => {
  const way = useSyncExternalStore(subscribeToInstall, installWay)
  if (!way) return null
  return (
    <Frame className="weapon" size="s">
      <Heading level={2} look="label">
        {T.install}
      </Heading>
      <Text tone="soft" size="small">
        {T.installWhy} {way === 'menu' && T.installMenu}
      </Text>
      <Stack row gap={3}>
        {way === 'prompt' && <Button onClick={install}>{T.installNow}</Button>}
        <Button look="tertiary" onClick={dismissInstall}>
          {T.installLater}
        </Button>
      </Stack>
    </Frame>
  )
}
