import { useState } from 'react'
import { Button, ConfirmDialog } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { startingHacksilver } from '../shared/world/comforts.ts'
import { openGates, type Profile } from '../shared/world/profile.ts'
import { type ArmedPurchase, isArmed, NO_PURCHASE, type Purchase, withClass } from '../shared/world/purchase.ts'
import type { Run } from '../shared/world/run.ts'
import { ClassSection } from './ClassSection.tsx'
import { GatePicker } from './GatePicker.tsx'
import { placeOfRun } from './placeText.ts'
import { ScrollScreen } from './ScrollScreen.tsx'
import { SimplePieces } from './SimplePieces.tsx'
import { WeaponShop } from './WeaponShop.tsx'

interface Props {
  profile: Profile
  // The run that starting this one would replace.
  saved: Run | null
  onStart: (purchase: ArmedPurchase, stretch: number) => void
  onBack: () => void
}

export const PreparationScreen = ({ profile, saved, onStart, onBack }: Props) => {
  const { unlocks, comforts } = profile
  const hacksilver = startingHacksilver(comforts)
  const [stretch, setStretch] = useState(1)
  const [purchase, setPurchase] = useState<Purchase>(NO_PURCHASE)
  const start = () => {
    if (isArmed(purchase)) onStart(purchase, stretch)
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
      <GatePicker gates={openGates(profile)} chosen={stretch} onChange={setStretch} />
      <ClassSection chosen={purchase.class} onChange={(name) => setPurchase(withClass(purchase, name, unlocks))} />
      <WeaponShop hacksilver={hacksilver} purchase={purchase} unlocks={unlocks} onChange={setPurchase} />
      <SimplePieces hacksilver={hacksilver} purchase={purchase} onChange={setPurchase} />
      <Button look="tertiary" onClick={onBack}>
        {T.back}
      </Button>
    </ScrollScreen>
  )
}
