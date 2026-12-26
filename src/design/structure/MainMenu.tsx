import { Toolbar } from 'radix-ui'
import { cx } from '../foundations/cx.ts'
import ornament from '../foundations/Ornament.module.css'
import { Ornament } from '../foundations/Ornament.tsx'
import styles from './MainMenu.module.css'

export interface MainMenuItem {
  id: string
  label: string
  disabled?: boolean
  onSelect?: () => void
}

interface Props {
  label: string
  items: MainMenuItem[]
  // Leans the menu, as if carved on a slab seen from the side.
  tilted?: boolean
}

// Arrow keys go from one item to the next.
export const MainMenu = ({ label, items, tilted = true }: Props) => (
  <Toolbar.Root className={cx(styles.menu, tilted && styles.tilted)} orientation="vertical" aria-label={label}>
    {items.map(({ id, label, disabled, onSelect }) => (
      <Toolbar.Button key={id} className={cx(ornament.host, styles.item)} disabled={disabled} onClick={onSelect}>
        <Ornament frame="hexagon" />
        {label}
      </Toolbar.Button>
    ))}
  </Toolbar.Root>
)
