import { T } from '../i18n/texts.ts'
import type { UpgradeId } from '../shared/world/upgrades.ts'
import { UpgradeCard } from './UpgradeCard.tsx'

interface Props {
  choices: UpgradeId[]
  owned: UpgradeId[]
  onChoose: (id: UpgradeId) => void
}

export const UpgradeChoice = ({ choices, owned, onChoose }: Props) => (
  <div className="overlay choice">
    <h2>{T.choose}</h2>
    <div className="cards">
      {choices.map((id) => (
        <UpgradeCard key={id} id={id} owned={owned.filter((each) => each === id).length} onChoose={() => onChoose(id)} />
      ))}
    </div>
  </div>
)
