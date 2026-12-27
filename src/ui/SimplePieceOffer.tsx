import { Badge, Frame, Heading, Icon, Stack, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import type { WornSlot } from '../shared/world/equipment.ts'
import { SIMPLE_PRICES } from '../shared/world/hacksilver.ts'
import { amount } from './figureText.ts'
import { OfferActions } from './OfferActions.tsx'
import { SLOT_ICONS } from './pieceText.ts'

interface Props {
  slot: WornSlot
  // Of the hacksilver held, once this piece is bought; negative when it is too dear.
  left: number
  isBought: boolean
  onBuy: () => void
  onGiveBack: () => void
}

export const SimplePieceOffer = ({ slot, left, isBought, onBuy, onGiveBack }: Props) => {
  const { name, text } = T.pieces[slot]
  const price = amount(SIMPLE_PRICES[slot])
  return (
    <Frame className="weapon" frame={isBought ? 'double' : 'plain'} size="s">
      <Stack className="offer-head" row gap={2}>
        <Icon name={SLOT_ICONS[slot]} />
        <Heading level={3} look="label">
          {name}
        </Heading>
        {isBought && <Badge>{T.weaponChosen}</Badge>}
      </Stack>
      <Text tone="soft" size="small">
        {text}
      </Text>
      <OfferActions
        name={name}
        action={isBought ? T.giveBack : T.buy}
        left={isBought ? Math.max(0, left) : left}
        onBuy={isBought ? onGiveBack : onBuy}
      >
        {left < 0 || isBought ? T.price(price) : T.priceAndLeft(price, amount(left))}
      </OfferActions>
    </Frame>
  )
}
