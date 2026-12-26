import { Button, Frame, Heading, Icon, Stack, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { healPriceOn } from '../shared/world/hacksilver.ts'
import { healRefusalOf, type Run } from '../shared/world/run.ts'
import { amount } from './figureText.ts'
import { ShopHeading } from './ShopHeading.tsx'

interface Props {
  run: Run
  onHeal: () => void
}

export const HaltShop = ({ run, onHeal }: Props) => {
  const { floor, hacksilver } = run
  const price = healPriceOn(floor)
  const refusal = healRefusalOf(run)
  const labels = { healthy: T.alreadyHealthy, poor: T.missing(amount(price - hacksilver)) }
  return (
    <Stack gap={3}>
      <ShopHeading title={T.hacksilver} hacksilver={hacksilver} />
      <Frame className="offer" frame="plain" size="s">
        <Stack row gap={3}>
          <Stack row gap={2}>
            <Icon name="heart" />
            <Stack gap={1}>
              <Heading level={3} look="label">
                {T.fullHeal}
              </Heading>
              <Text tone="soft" size="small">
                {refusal ? T.price(amount(price)) : T.priceAndLeft(amount(price), amount(hacksilver - price))}
              </Text>
            </Stack>
          </Stack>
          <Button disabled={refusal !== null} onClick={onHeal}>
            {refusal ? labels[refusal] : T.buy}
          </Button>
        </Stack>
      </Frame>
    </Stack>
  )
}
