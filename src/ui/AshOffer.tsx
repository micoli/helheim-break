import { Badge, Frame, Heading, Icon, type IconName, Stack, Text } from '../design/index.ts'
import type { PreviewName } from '../game/previews.ts'
import { T } from '../i18n/texts.ts'
import { amount } from './figureText.ts'
import { OfferActions } from './OfferActions.tsx'
import { Preview } from './Preview.tsx'

interface Props {
  icon: IconName
  // Shown instead of the icon.
  preview?: PreviewName
  name: string
  text: string
  // Those held, out of all there are.
  steps: { held: number; most: number }
  // Of the next step, null once all are held.
  price: number | null
  ashes: number
  onBuy: () => void
}

// Something sold for good at the refuge.
export const AshOffer = ({ icon, preview, name, text, steps: { held, most }, price, ashes, onBuy }: Props) => (
  <Frame className="weapon" frame={price === null ? 'double' : 'plain'} size="s">
    <Stack className="offer-head" row gap={2}>
      {preview ? <Preview name={preview} /> : <Icon name={icon} />}
      <Heading level={3} look="label">
        {name}
      </Heading>
      {(held > 0 || most > 1) && <Badge>{most > 1 ? T.steps(held, most) : T.owned}</Badge>}
    </Stack>
    <Text tone="soft" size="small">
      {text}
    </Text>
    {price !== null && (
      <OfferActions name={name} action={T.buy} left={ashes - price} onBuy={onBuy}>
        {T.ashPrice(amount(price))}
      </OfferActions>
    )}
  </Frame>
)
