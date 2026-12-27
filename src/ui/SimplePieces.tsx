import { Grid, Heading, Stack } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { WORN_SLOTS } from '../shared/world/equipment.ts'
import { costOf, type Purchase, without, withWorn } from '../shared/world/purchase.ts'
import { SimplePieceOffer } from './SimplePieceOffer.tsx'

interface Props {
  // Before anything is bought.
  hacksilver: number
  purchase: Purchase
  onChange: (purchase: Purchase) => void
}

export const SimplePieces = ({ hacksilver, purchase, onChange }: Props) => (
  <Stack gap={3}>
    <Heading level={2} look="heading">
      {T.simplePieces}
    </Heading>
    <Grid min={280}>
      {WORN_SLOTS.map((slot) => (
        <SimplePieceOffer
          key={slot}
          slot={slot}
          left={hacksilver - costOf(withWorn(purchase, slot))}
          isBought={purchase.worn.includes(slot)}
          onBuy={() => onChange(withWorn(purchase, slot))}
          onGiveBack={() => onChange(without(purchase, slot))}
        />
      ))}
    </Grid>
  </Stack>
)
