import { Frame, Text } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import { type Offer, withOffer } from '../shared/world/equipment.ts'
import { costOfOffer, offerPriceOf, resaleFor } from '../shared/world/shop.ts'
import type { HeroSheet } from '../shared/world/state.ts'
import { EffectList } from './EffectList.tsx'
import { amount } from './figureText.ts'
import { OfferActions } from './OfferActions.tsx'
import { PieceHead } from './PieceHead.tsx'
import { pieceName } from './pieceText.ts'
import { RarityMark } from './RarityMark.tsx'
import { StatChanges } from './StatChanges.tsx'

interface Props {
  offer: Offer
  hero: HeroSheet
  hacksilver: number
  onBuy: () => void
}

const FRAMES = ['plain', 'double', 'knot'] as const

export const PieceOffer = ({ offer, hero, hacksilver, onBuy }: Props) => {
  const { slot, piece } = offer
  const weapon = offer.slot === 'weapon' ? offer.weapon : hero.weapon
  const worn = hero.equipment[slot]
  const cost = costOfOffer(offer, hero)
  const left = hacksilver - cost
  return (
    <Frame className="weapon" frame={FRAMES[piece.effects.length]} size="s">
      <PieceHead slot={slot} weapon={weapon} piece={piece} />
      {weapon !== hero.weapon && (
        <Text tone="soft" size="small">
          {T.weapons[weapon].text}
        </Text>
      )}
      <EffectList effects={piece.effects} />
      <StatChanges before={hero} after={withOffer(hero, offer)} />
      <div className="instead">
        {worn ? (
          <>
            <Text tone="soft" size="small">
              {T.instead(`${pieceName(slot, hero.weapon)}, ${T.level(worn.level)}`)} <RarityMark piece={worn} />
            </Text>
            {worn.effects.map((id) => (
              <Text key={id} tone="soft" size="small">
                − {T.effects[id].name} · {T.effects[id].effect}
              </Text>
            ))}
            <Text tone="soft" size="small">
              {T.resale(amount(resaleFor(slot, hero)), amount(offerPriceOf(offer, hero)))}
            </Text>
          </>
        ) : (
          <Text tone="soft" size="small">
            {T.nothingWorn}
          </Text>
        )}
      </div>
      <OfferActions name={pieceName(slot, weapon)} action={T.buy} left={left} onBuy={onBuy}>
        {cost < 0 ? T.gain(amount(-cost)) : left < 0 ? T.price(amount(cost)) : T.priceAndLeft(amount(cost), amount(left))}
      </OfferActions>
    </Frame>
  )
}
