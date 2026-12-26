import { Grid, Stack } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { costOf, type Purchase } from '../shared/world/purchase.ts'
import { WEAPON_NAMES } from '../shared/world/weapons.ts'
import { ShopHeading } from './ShopHeading.tsx'
import { WeaponOffer } from './WeaponOffer.tsx'

interface Props {
  // Before anything is bought.
  hacksilver: number
  purchase: Purchase
  onChange: (purchase: Purchase) => void
}

export const WeaponShop = ({ hacksilver, purchase, onChange }: Props) => (
  <Stack gap={3}>
    <ShopHeading title={T.firstWeapon} hacksilver={hacksilver - costOf(purchase)} />
    <Grid min={300}>
      {WEAPON_NAMES.map((weapon) => (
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
