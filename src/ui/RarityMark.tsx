import { T } from '../i18n/texts.ts'
import { MOST_EFFECTS, type Piece, rarityOf } from '../shared/world/equipment.ts'

// Told by a word and by filled diamonds, so that colour is never needed.
export const RarityMark = ({ piece }: { piece: Piece }) => {
  const rarity = rarityOf(piece)
  return (
    <span className={`rarity ${rarity}`}>
      <span aria-hidden>{Array.from({ length: MOST_EFFECTS }, (_, i) => (i < piece.effects.length ? '◆' : '◇')).join('')}</span>{' '}
      {T.rarities[rarity]}
    </span>
  )
}
