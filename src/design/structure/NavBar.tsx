import { NavigationMenu } from 'radix-ui'
import { Icon } from '../foundations/Icon.tsx'
import type { IconName } from '../foundations/icons.ts'
import styles from './NavBar.module.css'

export interface NavItem {
  id: string
  label: string
  href: string
  icon: IconName
}

interface Props {
  label: string
  items: NavItem[]
  current: string
  onNavigate?: (id: string) => void
  // `dock` suits the bottom of a phone, `list` a drawer.
  look?: 'row' | 'dock' | 'list'
}

export const NavBar = ({ label, items, current, onNavigate, look = 'row' }: Props) => (
  <NavigationMenu.Root className={styles.nav} data-look={look} aria-label={label} orientation={look === 'list' ? 'vertical' : 'horizontal'}>
    <NavigationMenu.List className={styles.items}>
      {items.map(({ id, label, href, icon }) => (
        <NavigationMenu.Item key={id} className={styles.item}>
          <NavigationMenu.Link className={styles.link} href={href} active={id === current} onSelect={() => onNavigate?.(id)}>
            <Icon name={icon} />
            {label}
          </NavigationMenu.Link>
        </NavigationMenu.Item>
      ))}
    </NavigationMenu.List>
  </NavigationMenu.Root>
)
