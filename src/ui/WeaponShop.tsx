import { Grid, Stack } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { costOf, type Purchase } from '../shared/world/purchase.ts'
import { type UnlockId, weaponsOf } from '../shared/world/unlocks.ts'
import { ShopHeading } from './ShopHeading.tsx'
import { WeaponOffer } from './WeaponOffer.tsx'

interface Props {
  // Before anything is bought.
  hacksilver: number
  purchase: Purchase
  unlocks: readonly UnlockId[]
  onChange: (purchase: Purchase) => void
}

export const WeaponShop = ({ hacksilver, purchase, unlocks, onChange }: Props) => (
  <Stack gap={3}>
    <ShopHeading title={T.firstWeapon} hacksilver={hacksilver - costOf(purchase)} />
    <Grid min={300}>
      {weaponsOf(purchase.class, unlocks).map((weapon) => (
        <WeaponOffer
          key={weapon}
          weapon={weapon}
          left={hacksilver - costOf({ ...purchase, weapon })}
          isBought={purchase.weapon === weapon}
          onBuy={() => onChange({ ...purchase, weapon })}
          onGiveBack={() => onChange({ ...purchase, weapon: null })}
        />
      ))}
    </Grid>
  </Stack>
)
