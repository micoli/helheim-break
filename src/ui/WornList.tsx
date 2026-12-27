import { Frame, Grid, Heading, Stack } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { type Equipment, SLOTS } from '../shared/world/equipment.ts'
import type { WeaponName } from '../shared/world/weapons.ts'
import { EffectList } from './EffectList.tsx'
import { PieceHead } from './PieceHead.tsx'

interface Props {
  equipment: Equipment
  weapon: WeaponName
}

export const WornList = ({ equipment, weapon }: Props) => (
  <Stack gap={2}>
    <Heading level={2} look="heading">
      {T.equipment}
    </Heading>
    <Grid min={260}>
      {SLOTS.map((slot) => (
        <Frame key={slot} className="weapon" size="s">
          <PieceHead slot={slot} weapon={weapon} piece={equipment[slot]} />
          <EffectList effects={equipment[slot]?.effects ?? []} />
        </Frame>
      ))}
    </Grid>
  </Stack>
)
