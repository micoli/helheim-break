import { SIGNS } from '../game/signs.ts'
import { T } from '../i18n/texts.ts'
import { UPGRADES, type UpgradeId } from '../shared/world/upgrades.ts'

export const UpgradeList = ({ upgrades }: { upgrades: UpgradeId[] }) => (
  <ul className="owned">
    {[...new Set(upgrades)].map((id) => {
      const count = upgrades.filter((each) => each === id).length
      const { icon, color } = SIGNS[UPGRADES[id].kind]
      return (
        <li key={id} title={`${T.upgrades[id].name} : ${T.upgrades[id].effect}`} style={{ borderColor: color }}>
          {icon}
          {count > 1 && <sub>{count}</sub>}
        </li>
      )
    })}
  </ul>
)
