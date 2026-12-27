import { useSyncExternalStore } from 'react'
import { Banner, Button } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { isNewVersionReady, loadNewVersion, postponeNewVersion, subscribeToNewVersion } from './newVersion.ts'

export const NewVersionBanner = () => {
  const isReady = useSyncExternalStore(subscribeToNewVersion, isNewVersionReady)
  if (!isReady) return null
  return (
    <div className="new-version">
      <Banner
        closeLabel={T.newVersionLater}
        onClose={postponeNewVersion}
        action={<Button onClick={loadNewVersion}>{T.newVersionLoad}</Button>}
      >
        {T.newVersion}
      </Banner>
    </div>
  )
}
