import { Heading, Segments, Select, Stack, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { firstFloorOf, gateHacksilver, gatePoints } from '../shared/world/gates.ts'
import { amount } from './figureText.ts'

// Any more would not fit side by side on a phone.
const MOST_SEGMENTS = 3

interface Props {
  gates: readonly number[]
  chosen: number
  onChange: (stretch: number) => void
}

// Nothing to pick from until a second gate leads somewhere.
export const GatePicker = ({ gates, chosen, onChange }: Props) => {
  if (gates.length < 2) return null
  const options = gates.map((stretch) => ({ value: String(stretch), label: T.gateFloor(firstFloorOf(stretch)) }))
  const field = { label: T.gateTitle, value: String(chosen) }
  const change = (value: string) => onChange(Number(value))
  return (
    <Stack gap={3}>
      <Heading level={2} look="heading">
        {T.gateTitle}
      </Heading>
      {gates.length > MOST_SEGMENTS ? (
        <Select {...field} options={options} onValueChange={change} />
      ) : (
        <Segments {...field} options={options} onChange={change} />
      )}
      <Text>{T.stretches[chosen - 1]}</Text>
      <Text tone="soft" size="small" role="status">
        {chosen > 1 ? T.gateGives(gatePoints(chosen), amount(gateHacksilver(chosen))) : T.gateFirst}
      </Text>
    </Stack>
  )
}
