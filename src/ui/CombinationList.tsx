import { Heading, Icon, Stack, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { COMBINATION_NAMES, COMBINATIONS, ELEMENTS } from '../shared/world/elements.ts'
import { ELEMENT_ICONS } from './pieceText.ts'

export const CombinationList = () => (
  <Stack gap={2}>
    <Heading level={2} look="heading">
      {T.combinationsTitle}
    </Heading>
    <Text tone="soft" size="small">
      {T.combinationsNote}
    </Text>
    <ul className="combinations">
      {ELEMENTS.map((element) => (
        <li key={element}>
          <span className={`element ${element}`}>
            <Icon name={ELEMENT_ICONS[element]} size="s" />
          </span>
          <span>
            <strong>{T.elements[element].name}</strong> · {T.elements[element].effect}
          </span>
        </li>
      ))}
      {COMBINATION_NAMES.map((name) => (
        <li key={name}>
          {COMBINATIONS[name].elements.map((element) => (
            <span key={element} className={`element ${element}`}>
              <Icon name={ELEMENT_ICONS[element]} size="s" label={T.elements[element].name} />
            </span>
          ))}
          <span>
            <strong>{T.combinations[name].name}</strong> · {T.combinations[name].effect}
          </span>
        </li>
      ))}
    </ul>
  </Stack>
)
