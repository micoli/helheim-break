import { Heading, Icon, Stack } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { amount } from './figureText.ts'

interface Props {
  title: string
  hacksilver: number
}

export const ShopHeading = ({ title, hacksilver }: Props) => (
  <Stack className="halt-heading" row gap={3}>
    <Heading level={2} look="heading">
      {title}
    </Heading>
    <strong className="halt-held" role="status">
      <Icon name="silver" size="s" />
      {T.held(amount(hacksilver))}
    </strong>
  </Stack>
)
