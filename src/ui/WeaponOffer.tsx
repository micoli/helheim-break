import { Badge, Button, Frame, Heading, Stack, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { WEAPON_PRICES } from '../shared/world/hacksilver.ts'
import type { WeaponName } from '../shared/world/weapons.ts'
import { amount } from './figureText.ts'
import { Preview } from './Preview.tsx'
import { weaponFigures } from './weaponFigures.ts'

interface Props {
  weapon: WeaponName
  // Of the hacksilver held, once this weapon is bought; negative when it is too dear.
  left: number
  isBought: boolean
  onBuy: () => void
  onGiveBack: () => void
}

export const WeaponOffer = ({ weapon, left, isBought, onBuy, onGiveBack }: Props) => {
  const { name, text } = T.weapons[weapon]
  const price = amount(WEAPON_PRICES[weapon])
  const isTooDear = left < 0
  const action = isBought ? T.giveBack : T.buy
  return (
    <Frame className="weapon" frame={isBought ? 'double' : 'plain'} size="s">
      <Stack className="offer-head" row gap={2}>
        <Preview name={weapon} />
        <Heading level={3} look="label">
          {name}
        </Heading>
        {isBought && <Badge>{T.weaponChosen}</Badge>}
      </Stack>
      <Text tone="soft" size="small">
        {text}
      </Text>
      <dl className="figures">
        {weaponFigures(weapon).map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <Stack className="weapon-price" row gap={3}>
        <Text size="small">{isTooDear ? T.price(price) : T.priceAndLeft(price, amount(left))}</Text>
        <Button
          aria-label={isTooDear ? undefined : `${action}, ${name}`}
          disabled={isTooDear && !isBought}
          onClick={isBought ? onGiveBack : onBuy}
        >
          {isTooDear ? T.missing(amount(-left)) : action}
        </Button>
      </Stack>
    </Frame>
  )
}
