import { Badge, Frame, Heading, Icon, Stack, StatList, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { ATTRIBUTES } from '../shared/world/attributes.ts'
import { CLASS_NAMES, CLASSES, type ClassName } from '../shared/world/classes.ts'
import { ClassOption } from './ClassOption.tsx'
import { CLASS_ICONS } from './classIcons.ts'

interface Props {
  chosen: ClassName
  onChange: (name: ClassName) => void
}

export const ClassSection = ({ chosen, onChange }: Props) => (
  <Stack gap={3}>
    <Heading level={2} look="heading">
      {T.classTitle}
    </Heading>
    <div className="classes" role="group" aria-label={T.classTitle}>
      {CLASS_NAMES.map((name) => (
        <ClassOption key={name} name={name} isChosen={name === chosen} onChoose={() => onChange(name)} />
      ))}
    </div>
    <Frame className="class" frame="double" size="s">
      <Stack gap={2}>
        <Stack className="offer-head" row gap={2}>
          <Icon name={CLASS_ICONS[chosen]} />
          <Heading level={3} look="label">
            {T.classes[chosen].name}
          </Heading>
          <Badge>{T.classChosen}</Badge>
        </Stack>
        <div role="status">
          <Text tone="soft" size="small">
            {T.classes[chosen].text}
          </Text>
          <Text size="small">{T.heroes[chosen]}</Text>
        </div>
        <StatList
          stats={ATTRIBUTES.map((attribute) => ({ label: T.attributes[attribute], value: CLASSES[chosen].attributes[attribute] }))}
        />
      </Stack>
    </Frame>
  </Stack>
)
