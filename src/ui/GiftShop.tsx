import { Grid, type IconName } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { GIFT_IDS, GIFTS, type GiftId } from '../shared/world/gifts.ts'
import { buyGift, giftPriceOf, type Profile } from '../shared/world/profile.ts'
import { AshOffer } from './AshOffer.tsx'

const ICONS: Record<GiftId, IconName> = {
  health: 'heart',
  strength: 'axe',
  speed: 'boot',
  dexterity: 'eye',
  magic: 'whirl',
  dash: 'horseshoe',
  revival: 'flame',
}

interface Props {
  profile: Profile
  onChange: (edit: (profile: Profile) => Profile) => void
}

export const GiftShop = ({ profile, onChange }: Props) => (
  <Grid min={280}>
    {GIFT_IDS.map((id) => (
      <AshOffer
        key={id}
        icon={ICONS[id]}
        {...T.gifts[id]}
        steps={{ held: profile.gifts[id], most: GIFTS[id].prices.length }}
        price={giftPriceOf(profile, id)}
        ashes={profile.ashes}
        onBuy={() => onChange((current) => buyGift(current, id))}
      />
    ))}
  </Grid>
)
