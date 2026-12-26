import { Frame, Heading, Icon, IconButton, type IconName, Stack } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { type Attribute, type Figures, figuresUnder } from '../shared/world/attributes.ts'
import { WEAPONS, type WeaponName } from '../shared/world/weapons.ts'
import { Change } from './Change.tsx'
import { figureText } from './figureText.ts'

const ICONS: Record<Attribute, IconName> = { strength: 'axe', speed: 'boot', dexterity: 'eye', magic: 'whirl' }

interface Props {
  attribute: Attribute
  value: number
  // Those tried out on it.
  points: number
  weapon: WeaponName
  before: Figures
  after: Figures
  canAdd: boolean
  isOpen: boolean
  onChange: (points: number) => void
}

export const AttributeCard = ({ attribute, value, points, weapon, before, after, canAdd, isOpen, onChange }: Props) => {
  const name = T.attributes[attribute]
  return (
    <Frame className="attribute" frame={points > 0 ? 'double' : 'plain'} size="s">
      <Stack className="attribute-head" row gap={2}>
        <Icon name={ICONS[attribute]} />
        <Heading level={3} look="label">
          {name}
        </Heading>
        {isOpen && (
          <IconButton icon="minus" look="framed" label={T.takePoint(name)} disabled={points === 0} onClick={() => onChange(points - 1)} />
        )}
        <strong className="attribute-value" role="status">
          <Change before={String(value)} after={String(value + points)} />
        </strong>
        {isOpen && (
          <IconButton icon="plus" look="framed" label={T.addPoint(name)} disabled={!canAdd} onClick={() => onChange(points + 1)} />
        )}
      </Stack>
      <dl className="figures">
        {figuresUnder(attribute, WEAPONS[weapon].attribute).map((figure) => (
          <div key={figure}>
            <dt>{T.figures[figure]}</dt>
            <dd>
              <Change before={figureText(figure, before[figure], weapon)} after={figureText(figure, after[figure], weapon)} />
            </dd>
          </div>
        ))}
      </dl>
    </Frame>
  )
}
