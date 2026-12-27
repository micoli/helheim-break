import { Heading, Stack } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import type { Piece, Slot } from '../shared/world/equipment.ts'
import type { WeaponName } from '../shared/world/weapons.ts'
import { Preview } from './Preview.tsx'
import { pieceName, piecePreview } from './pieceText.ts'
import { RarityMark } from './RarityMark.tsx'

interface Props {
  slot: Slot
  weapon: WeaponName
  // Null for an empty slot.
  piece: Piece | null
}

export const PieceHead = ({ slot, weapon, piece }: Props) => (
  <Stack className="offer-head" row gap={2}>
    <Preview name={piecePreview(slot, weapon)} isFaded={!piece} />
    <Stack className="piece-name" gap={1}>
      <Heading level={3} look="label">
        {pieceName(slot, weapon)}
      </Heading>
      <small>{piece ? T.level(piece.level) : T.nothingWorn}</small>
    </Stack>
    {piece && <RarityMark piece={piece} />}
  </Stack>
)
