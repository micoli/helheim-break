import { Badge, Frame, Grid, Heading, Icon, type IconName, Stack, StatList, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { ATTRIBUTES, BERSERKER } from '../shared/world/attributes.ts'
import { CLASS_NAMES, type ClassName, PLAYABLE_CLASS } from '../shared/world/classes.ts'

const ICONS: Record<ClassName, IconName> = { berserker: 'helmet', scout: 'boot', hunter: 'eye', volva: 'whirl' }

export const ClassSection = () => (
  <Stack gap={3}>
    <Heading level={2} look="heading">
      {T.classTitle}
    </Heading>
    <Frame className="class" frame="double" size="s">
      <Stack gap={2}>
        <Stack className="offer-head" row gap={2}>
          <Icon name={ICONS[PLAYABLE_CLASS]} />
          <Heading level={3} look="label">
            {T.classes[PLAYABLE_CLASS]}
          </Heading>
          <Badge>{T.classChosen}</Badge>
        </Stack>
        <Text tone="soft" size="small">
          {T.berserker}
        </Text>
        <StatList stats={ATTRIBUTES.map((attribute) => ({ label: T.attributes[attribute], value: BERSERKER[attribute] }))} />
      </Stack>
    </Frame>
    <Grid className="coming">
      {CLASS_NAMES.filter((name) => name !== PLAYABLE_CLASS).map((name) => (
        <Frame key={name} className="coming-class" frame="plain" size="s">
          <Icon name={ICONS[name]} />
          <Heading level={3} look="label">
            {T.classes[name]}
          </Heading>
          <Text tone="soft" size="small">
            {T.comingSoon}
          </Text>
        </Frame>
      ))}
    </Grid>
  </Stack>
)
