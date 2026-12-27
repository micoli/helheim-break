import { useState } from 'react'
import { Button, Meter, Stack, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { type Attributes, NO_POINTS, pointsIn } from '../shared/world/attributes.ts'
import type { Slot } from '../shared/world/equipment.ts'
import { HALT } from '../shared/world/rules.ts'
import { isAtGate, type Run } from '../shared/world/run.ts'
import { statsOf } from '../shared/world/stats.ts'
import { AttributePicker } from './AttributePicker.tsx'
import { percent } from './figureText.ts'
import { HealOffer } from './HealOffer.tsx'
import { ScrollScreen } from './ScrollScreen.tsx'
import { ShopHeading } from './ShopHeading.tsx'
import { Stall } from './Stall.tsx'
import { UpgradeShop } from './UpgradeShop.tsx'

interface Props {
  run: Run
  onPlace: (points: Attributes) => void
  onHeal: () => void
  onBuy: (index: number) => void
  onRedraw: () => void
  onUpgrade: (slot: Slot) => void
  onClimb: () => void
  onQuit: () => void
}

export const HaltScreen = ({ run, onPlace, onHeal, onBuy, onRedraw, onUpgrade, onClimb, onQuit }: Props) => {
  const { floor, halt, hacksilver } = run
  const hero = run.heroes[0]!
  const isGate = isAtGate(run)
  const held = halt?.points ?? 0
  const [points, setPoints] = useState(NO_POINTS)
  const left = held - pointsIn(points)
  const confirm = () => {
    onPlace(points)
    setPoints(NO_POINTS)
  }
  return (
    <ScrollScreen
      title={isGate ? T.gateHalt : T.halt}
      subtitle={isGate ? T.gateNote(floor + 1) : T.floorDone(floor)}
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
        <Meter label={T.health} value={Math.ceil(hero.health)} max={statsOf(hero).maxHealth} tone="health" detailed />
        {!isGate && (
          <Text tone="soft" size="small">
            {T.rested(percent(HALT.heal))}
          </Text>
        )}
      </Stack>
      <AttributePicker hero={hero} points={points} left={left} isOpen={held > 0} onChange={setPoints} />
      <Stack gap={3}>
        <ShopHeading title={T.hacksilver} hacksilver={hacksilver} />
        <HealOffer run={run} onHeal={onHeal} />
      </Stack>
      <Stall run={run} onBuy={onBuy} onRedraw={onRedraw} />
      <UpgradeShop run={run} onUpgrade={onUpgrade} />
      <Button look="tertiary" onClick={onQuit}>
        {T.saveAndQuit}
      </Button>
    </ScrollScreen>
  )
}
