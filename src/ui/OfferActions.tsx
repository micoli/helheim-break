import { Button, Stack, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { amount } from './figureText.ts'

interface Props {
  // What is told of the price.
  children: string
  // What is bought, for whoever does not see the card.
  name: string
  action: string
  // Of the hacksilver held once paid; negative when it is too dear.
  left: number
  onBuy: () => void
}

export const OfferActions = ({ children, name, action, left, onBuy }: Props) => {
  const isTooDear = left < 0
  return (
    <Stack className="weapon-price" row gap={3}>
      <Text size="small">{children}</Text>
      <Button aria-label={isTooDear ? undefined : `${action}, ${name}`} disabled={isTooDear} onClick={onBuy}>
        {isTooDear ? T.missing(amount(-left)) : action}
      </Button>
    </Stack>
  )
}
