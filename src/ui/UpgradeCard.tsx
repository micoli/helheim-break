import { SIGNS } from '../game/signs.ts'
import { T } from '../i18n/texts.ts'
import { UPGRADES, type UpgradeId } from '../shared/world/upgrades.ts'

interface Props {
  id: UpgradeId
  owned: number
  onChoose: () => void
}

export const UpgradeCard = ({ id, owned, onChoose }: Props) => {
  const { icon, color } = SIGNS[UPGRADES[id].kind]
  const { name, effect } = T.upgrades[id]
  return (
    <button className="card" style={{ borderColor: color }} onClick={onChoose}>
      <span>{icon}</span>
      <strong>
        {name}
        {owned > 0 && ` ×${owned + 1}`}
      </strong>
      <small>{effect}</small>
    </button>
  )
}
