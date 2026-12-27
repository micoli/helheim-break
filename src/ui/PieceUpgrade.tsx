import { Frame } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import type { Slot } from '../shared/world/equipment.ts'
import { raised, upgradeCostOf } from '../shared/world/shop.ts'
import type { HeroSheet } from '../shared/world/state.ts'
import { EffectList } from './EffectList.tsx'
import { amount } from './figureText.ts'
import { OfferActions } from './OfferActions.tsx'
import { PieceHead } from './PieceHead.tsx'
import { pieceName } from './pieceText.ts'
import { StatChanges } from './StatChanges.tsx'

interface Props {
  slot: Slot
  hero: HeroSheet
  hacksilver: number
  onUpgrade: () => void
}

export const PieceUpgrade = ({ slot, hero, hacksilver, onUpgrade }: Props) => {
  const piece = hero.equipment[slot]
  const cost = upgradeCostOf(slot, hero)
  if (!piece || cost === null) return null
  const left = hacksilver - cost
  return (
    <Frame className="weapon" size="s">
      <PieceHead slot={slot} weapon={hero.weapon} piece={piece} />
      <EffectList effects={piece.effects} />
      <StatChanges before={hero} after={{ ...hero, equipment: raised(hero.equipment, slot) }} />
      <OfferActions name={pieceName(slot, hero.weapon)} action={T.upgrade} left={left} onBuy={onUpgrade}>
        {left < 0 ? T.price(amount(cost)) : T.priceAndLeft(amount(cost), amount(left))}
      </OfferActions>
    </Frame>
  )
}
