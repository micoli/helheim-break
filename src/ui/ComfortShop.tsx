import { Grid, type IconName } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { COMFORT_IDS, COMFORTS, type ComfortId } from '../shared/world/comforts.ts'
import { buyComfort, comfortPriceOf, type Profile } from '../shared/world/profile.ts'
import { AshOffer } from './AshOffer.tsx'

const ICONS: Record<ComfortId, IconName> = { hacksilver: 'silver', redraws: 'tent' }

interface Props {
  profile: Profile
  onChange: (edit: (profile: Profile) => Profile) => void
}

export const ComfortShop = ({ profile, onChange }: Props) => (
  <Grid min={280}>
    {COMFORT_IDS.map((id) => (
      <AshOffer
        key={id}
        icon={ICONS[id]}
        {...T.comforts[id]}
        steps={{ held: profile.comforts[id], most: COMFORTS[id].prices.length }}
        price={comfortPriceOf(profile, id)}
        ashes={profile.ashes}
        onBuy={() => onChange((current) => buyComfort(current, id))}
      />
    ))}
  </Grid>
)
