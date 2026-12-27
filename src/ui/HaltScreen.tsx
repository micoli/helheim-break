import { useState } from 'react'
import { Button, Meter, Stack, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { type Attributes, figuresOf, NO_POINTS, pointsIn } from '../shared/world/attributes.ts'
import { HALT } from '../shared/world/rules.ts'
import type { Run } from '../shared/world/run.ts'
import { WEAPONS } from '../shared/world/weapons.ts'
import { AttributePicker } from './AttributePicker.tsx'
import { percent } from './figureText.ts'
import { HaltShop } from './HaltShop.tsx'
import { ScrollScreen } from './ScrollScreen.tsx'

interface Props {
  run: Run
  onPlace: (points: Attributes) => void
  onHeal: () => void
  onClimb: () => void
  onQuit: () => void
}

export const HaltScreen = ({ run, onPlace, onHeal, onClimb, onQuit }: Props) => {
  const { floor, halt, heroes } = run
  const { class: name, health, attributes, weapon } = heroes[0]!
  const held = halt?.points ?? 0
  const [points, setPoints] = useState(NO_POINTS)
  const left = held - pointsIn(points)
  const confirm = () => {
    onPlace(points)
    setPoints(NO_POINTS)
  }
  return (
    <ScrollScreen
      title={T.halt}
      subtitle={T.floorDone(floor)}
      actions={
        held > 0 ? (
          <Button look="primary" disabled={left > 0} onClick={confirm}>
            {T.confirmPoints}
          </Button>
        ) : (
          <Button look="primary" onClick={onClimb}>
            {T.climbTo(floor + 1)}
          </Button>
        )
      }
    >
      <Stack gap={2}>
        <Meter
          label={T.health}
          value={Math.ceil(health)}
          max={figuresOf(attributes, WEAPONS[weapon].attribute).maxHealth}
          tone="health"
          detailed
        />
        <Text tone="soft" size="small">
          {T.rested(percent(HALT.heal))}
        </Text>
      </Stack>
      <AttributePicker
        heroClass={name}
        attributes={attributes}
        weapon={weapon}
        points={points}
        left={left}
        isOpen={held > 0}
        onChange={setPoints}
      />
      <HaltShop run={run} onHeal={onHeal} />
      <Button look="tertiary" onClick={onQuit}>
        {T.saveAndQuit}
      </Button>
    </ScrollScreen>
  )
}
