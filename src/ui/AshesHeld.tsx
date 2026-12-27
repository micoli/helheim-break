import { Icon } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { amount } from './figureText.ts'

export const AshesHeld = ({ ashes }: { ashes: number }) => (
  <strong className="ashes" role="status">
    <Icon name="ashes" size="s" />
    {T.ashesHeld(amount(ashes))}
  </strong>
)
