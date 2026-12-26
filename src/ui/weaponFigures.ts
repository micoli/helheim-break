import { T } from '../i18n/texts.ts'
import { WEAPONS, type WeaponName } from '../shared/world/weapons.ts'
import { amount, metres, seconds } from './figureText.ts'

// Those of the weapon alone, before any attribute.
export const weaponFigures = (weapon: WeaponName): { label: string; value: string }[] => {
  const { blows } = WEAPONS[weapon]
  const reaches = blows.map(({ reach }) => reach)
  return [
    { label: T.blowDamage, value: blows.map(({ damage }) => amount(damage)).join(' · ') },
    { label: T.chainTime, value: seconds(blows.reduce((sum, { ends }) => sum + ends, 0)) },
    { label: T.reach, value: metres(Math.max(...reaches)) },
  ]
}
