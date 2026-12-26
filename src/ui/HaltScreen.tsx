import { useState } from 'react'
import { Button, Heading, Meter, Stack, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { type Attributes, figuresOf, NO_POINTS, pointsIn } from '../shared/world/attributes.ts'
import { HALT } from '../shared/world/rules.ts'
import type { Run } from '../shared/world/run.ts'
import { WEAPONS } from '../shared/world/weapons.ts'
import { AttributePicker } from './AttributePicker.tsx'
import { percent } from './figureText.ts'
import { HaltShop } from './HaltShop.tsx'

interface Props {
  run: Run
  onPlace: (points: Attributes) => void
  onHeal: () => void
  onClimb: () => void
  onQuit: () => void
}

// Its body is a list of sections that scrolls above the way on.
export const HaltScreen = ({ run, onPlace, onHeal, onClimb, onQuit }: Props) => {
  const { floor, halt, heroes } = run
  const { health, attributes, weapon } = heroes[0]!
  const held = halt?.points ?? 0
  const [points, setPoints] = useState(NO_POINTS)
  const left = held - pointsIn(points)
  const confirm = () => {
    onPlace(points)
    setPoints(NO_POINTS)
  }
  return (
    <main className="halt">
      <div className="halt-body">
        <Stack className="halt-sections" gap={5}>
          <Stack className="halt-title" gap={1}>
            <Heading level={1} look="title">
              {T.halt}
            </Heading>
            <Text tone="soft">{T.floorDone(floor)}</Text>
          </Stack>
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
          <AttributePicker attributes={attributes} weapon={weapon} points={points} left={left} isOpen={held > 0} onChange={setPoints} />
          <HaltShop run={run} onHeal={onHeal} />
          <Button look="tertiary" onClick={onQuit}>
            {T.saveAndQuit}
          </Button>
        </Stack>
      </div>
      <Stack className="halt-actions" row gap={3}>
        {held > 0 ? (
          <Button look="primary" disabled={left > 0} onClick={confirm}>
            {T.confirmPoints}
          </Button>
        ) : (
          <Button look="primary" onClick={onClimb}>
            {T.climbTo(floor + 1)}
          </Button>
        )}
      </Stack>
    </main>
  )
}
