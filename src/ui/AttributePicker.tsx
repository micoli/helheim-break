import { Grid, Heading, Stack, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { ATTRIBUTES, type Attributes, figuresOf, withPoints } from '../shared/world/attributes.ts'
import type { ClassName } from '../shared/world/classes.ts'
import { WEAPONS, type WeaponName } from '../shared/world/weapons.ts'
import { AttributeCard } from './AttributeCard.tsx'

interface Props {
  attributes: Attributes
  heroClass: ClassName
  weapon: WeaponName
  // Those tried out, not confirmed yet.
  points: Attributes
  left: number
  // Whether there was any point to place.
  isOpen: boolean
  onChange: (points: Attributes) => void
}

export const AttributePicker = ({ attributes, heroClass, weapon, points, left, isOpen, onChange }: Props) => {
  const before = figuresOf(attributes, WEAPONS[weapon].attribute)
  const after = figuresOf(withPoints(attributes, points), WEAPONS[weapon].attribute)
  return (
    <Stack gap={3}>
      <Stack className="halt-heading" row gap={3}>
        <Heading level={2} look="heading">
          {T.attributesTitle}
        </Heading>
        <strong role="status">{left > 0 ? T.pointsLeft(left) : T.pointsPlaced}</strong>
      </Stack>
      {isOpen && (
        <Text tone="soft" size="small">
          {T.pointsNote}
        </Text>
      )}
      <Grid min={300}>
        {ATTRIBUTES.map((attribute) => (
          <AttributeCard
            key={attribute}
            attribute={attribute}
            value={attributes[attribute]}
            points={points[attribute]}
            heroClass={heroClass}
            weapon={weapon}
            before={before}
            after={after}
            canAdd={left > 0}
            isOpen={isOpen}
            onChange={(next) => onChange({ ...points, [attribute]: next })}
          />
        ))}
      </Grid>
    </Stack>
  )
}
