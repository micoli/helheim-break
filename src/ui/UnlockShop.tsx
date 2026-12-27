import { Grid, Heading, Stack } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { buyUnlock, type Profile, unlockPriceOf } from '../shared/world/profile.ts'
import { UNLOCK_IDS, UNLOCKS } from '../shared/world/unlocks.ts'
import { AshOffer } from './AshOffer.tsx'
import { unlockLook } from './unlockText.ts'

const KINDS = ['weapon', 'effect', 'item'] as const

interface Props {
  profile: Profile
  onChange: (edit: (profile: Profile) => Profile) => void
}

export const UnlockShop = ({ profile, onChange }: Props) =>
  KINDS.map((kind) => (
    <Stack key={kind} gap={3}>
      <Heading level={2} look="heading">
        {T.unlockKinds[kind]}
      </Heading>
      <Grid min={280}>
        {UNLOCK_IDS.filter((id) => UNLOCKS[id].kind === kind).map((id) => (
          <AshOffer
            key={id}
            {...unlockLook(id)}
            steps={{ held: profile.unlocks.includes(id) ? 1 : 0, most: 1 }}
            price={unlockPriceOf(profile, id)}
            ashes={profile.ashes}
            onBuy={() => onChange((current) => buyUnlock(current, id))}
          />
        ))}
      </Grid>
    </Stack>
  ))
