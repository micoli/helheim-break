import { Heading, Segments, Stack, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { firstFloorOf, gateHacksilver, gatePoints } from '../shared/world/gates.ts'
import { amount } from './figureText.ts'

interface Props {
  gates: readonly number[]
  chosen: number
  onChange: (stretch: number) => void
}

// Nothing to pick from until a second gate leads somewhere.
export const GatePicker = ({ gates, chosen, onChange }: Props) => {
  if (gates.length < 2) return null
  return (
    <Stack gap={3}>
      <Heading level={2} look="heading">
        {T.gateTitle}
      </Heading>
      <Segments
        label={T.gateTitle}
        options={gates.map((stretch) => ({ value: String(stretch), label: T.gateFloor(firstFloorOf(stretch)) }))}
        value={String(chosen)}
        onChange={(value) => onChange(Number(value))}
      />
      <Text tone="soft" size="small" role="status">
        {chosen > 1 ? T.gateGives(gatePoints(chosen), amount(gateHacksilver(chosen))) : T.gateFirst}
      </Text>
    </Stack>
  )
}
