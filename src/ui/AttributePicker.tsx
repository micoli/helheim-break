import { Grid, Heading, Stack, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { ATTRIBUTES, type Attributes, withPoints } from '../shared/world/attributes.ts'
import type { HeroSheet } from '../shared/world/state.ts'
import { statsOf } from '../shared/world/stats.ts'
import { AttributeCard } from './AttributeCard.tsx'

interface Props {
  hero: HeroSheet
  // Those tried out, not confirmed yet.
  points: Attributes
  left: number
  // Whether there was any point to place.
  isOpen: boolean
  onChange: (points: Attributes) => void
}

export const AttributePicker = ({ hero, points, left, isOpen, onChange }: Props) => {
  const { attributes, class: heroClass, weapon } = hero
  const before = statsOf(hero)
  const after = statsOf({ ...hero, attributes: withPoints(attributes, points) })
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
