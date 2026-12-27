import { Button, Frame, Grid, Heading, Stack, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import type { Run } from '../shared/world/run.ts'
import { freeRedrawsLeft, redrawCostOf } from '../shared/world/shop.ts'
import { amount } from './figureText.ts'
import { PieceOffer } from './PieceOffer.tsx'

interface Props {
  run: Run
  onBuy: (index: number) => void
  onRedraw: () => void
}

export const Stall = ({ run, onBuy, onRedraw }: Props) => {
  const { halt, heroes, hacksilver } = run
  const price = redrawCostOf(run)
  const free = freeRedrawsLeft(run)
  return (
    <Stack gap={3}>
      <Heading level={2} look="heading">
        {T.offersTitle}
      </Heading>
      <Text tone="soft" size="small">
        {T.offersNote}
      </Text>
      <Grid min={280}>
        {halt?.offers.map((offer, index) =>
          offer ? (
            <PieceOffer key={index} offer={offer} hero={heroes[0]!} hacksilver={hacksilver} onBuy={() => onBuy(index)} />
          ) : (
            <Frame key={index} className="sold" size="s">
              <Text tone="muted">{T.sold}</Text>
            </Frame>
          ),
        )}
      </Grid>
      <Stack className="redraw" row gap={3}>
        <Text tone="soft" size="small">
          {free ? T.freeRedraws(free) : `${T.price(amount(price))}. ${T.redrawNote}`}
        </Text>
        <Button disabled={price > hacksilver} onClick={onRedraw}>
          {price > hacksilver ? T.missing(amount(price - hacksilver)) : T.redraw}
        </Button>
      </Stack>
    </Stack>
  )
}
