import { DropdownMenu } from 'radix-ui'
import { Fragment, type ReactNode } from 'react'
import { Icon } from '../foundations/Icon.tsx'
import type { IconName } from '../foundations/icons.ts'
import { Ornament } from '../foundations/Ornament.tsx'
import popup from '../styles/popup.module.css'

export interface MenuEntry {
  id: string
  label: string
  icon?: IconName
  disabled?: boolean
  dangerous?: boolean
  onSelect?: () => void
}

interface Props {
  trigger: ReactNode
  // One list per group, with a line between them.
  groups: MenuEntry[][]
}

export const Menu = ({ trigger, groups }: Props) => (
  <DropdownMenu.Root>
    <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
    <DropdownMenu.Portal>
      <DropdownMenu.Content className={popup.popup} sideOffset={8} collisionPadding={12}>
        <Ornament frame="chamfer" size="s" />
        <div className={popup.scroll}>
          {groups.map((entries, i) => (
            <Fragment key={i}>
              {i > 0 && <DropdownMenu.Separator className={popup.separator} />}
              {entries.map(({ id, label, icon, disabled, dangerous, onSelect }) => (
                <DropdownMenu.Item
                  key={id}
                  className={popup.item}
                  disabled={disabled}
                  data-dangerous={dangerous || undefined}
                  onSelect={onSelect}
                >
                  {icon && <Icon name={icon} size="s" />}
                  {label}
                </DropdownMenu.Item>
              ))}
            </Fragment>
          ))}
        </div>
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  </DropdownMenu.Root>
)
