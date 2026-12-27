import { useEffect, useState } from 'react'
import { Heading } from '../design/index.ts'
import { T } from '../i18n/texts.ts'
import type { ItemId } from '../shared/world/items.ts'
import { ItemTile } from './ItemTile.tsx'

interface Props {
  choices: readonly ItemId[]
  onPick: (id: ItemId) => void
}

// Whoever was still striking must not pick without seeing.
const CLOSED_MS = 500

export const ItemChoice = ({ choices, onPick }: Props) => {
  const [isOpen, setOpen] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setOpen(true), CLOSED_MS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <section className="overlay choice" aria-label={T.pickItem}>
      <Heading level={2} look="title">
        {T.pickItem}
      </Heading>
      <div className="choices">
        {choices.map((id) => (
          <ItemTile key={id} id={id} isOpen={isOpen} onPick={() => onPick(id)} />
        ))}
      </div>
      <small>{T.itemsNote}</small>
    </section>
  )
}
