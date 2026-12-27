import { Grid, Heading, Stack, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { SLOTS, type Slot } from '../shared/world/equipment.ts'
import type { Run } from '../shared/world/run.ts'
import { PieceUpgrade } from './PieceUpgrade.tsx'

interface Props {
  run: Run
  onUpgrade: (slot: Slot) => void
}

export const UpgradeShop = ({ run, onUpgrade }: Props) => (
  <Stack gap={3}>
    <Heading level={2} look="heading">
      {T.upgradesTitle}
    </Heading>
    <Text tone="soft" size="small">
      {T.upgradesNote}
    </Text>
    <Grid min={280}>
      {SLOTS.map((slot) => (
        <PieceUpgrade key={slot} slot={slot} hero={run.heroes[0]!} hacksilver={run.hacksilver} onUpgrade={() => onUpgrade(slot)} />
      ))}
    </Grid>
  </Stack>
)
