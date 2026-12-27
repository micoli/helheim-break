import { useState } from 'react'
import { Button, ConfirmDialog } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { STARTING_HACKSILVER } from '../shared/world/hacksilver.ts'
import { type ArmedPurchase, isArmed, NO_PURCHASE, type Purchase, withClass } from '../shared/world/purchase.ts'
import type { Run } from '../shared/world/run.ts'
import { ClassSection } from './ClassSection.tsx'
import { placeOfRun } from './placeText.ts'
import { ScrollScreen } from './ScrollScreen.tsx'
import { SimplePieces } from './SimplePieces.tsx'
import { WeaponShop } from './WeaponShop.tsx'

interface Props {
  // The run that starting this one would replace.
  saved: Run | null
  onStart: (purchase: ArmedPurchase) => void
  onBack: () => void
}

export const PreparationScreen = ({ saved, onStart, onBack }: Props) => {
  const [purchase, setPurchase] = useState<Purchase>(NO_PURCHASE)
  const start = () => {
    if (isArmed(purchase)) onStart(purchase)
  }
  const startButton = (
    <Button look="primary" disabled={!isArmed(purchase)} onClick={saved ? undefined : start}>
      {isArmed(purchase) ? T.startRun : T.weaponNeeded}
    </Button>
  )
  return (
    <ScrollScreen
      title={T.preparation}
      subtitle={T.preparationNote}
      actions={
        saved ? (
          <ConfirmDialog
            trigger={startButton}
            title={T.replaceAsk}
            text={T.replaceWarning(placeOfRun(saved))}
            confirmLabel={T.replace}
            cancelLabel={T.back}
            onConfirm={start}
          />
        ) : (
          startButton
        )
      }
    >
      <ClassSection chosen={purchase.class} onChange={(name) => setPurchase(withClass(purchase, name))} />
      <WeaponShop hacksilver={STARTING_HACKSILVER} purchase={purchase} onChange={setPurchase} />
      <SimplePieces hacksilver={STARTING_HACKSILVER} purchase={purchase} onChange={setPurchase} />
      <Button look="tertiary" onClick={onBack}>
        {T.back}
      </Button>
    </ScrollScreen>
  )
}
