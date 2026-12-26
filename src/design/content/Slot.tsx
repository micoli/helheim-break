import type { ComponentProps } from 'react'
import { cx } from '../foundations/cx.ts'
import type { FrameName } from '../foundations/frames.ts'
import { Icon } from '../foundations/Icon.tsx'
import type { IconName } from '../foundations/icons.ts'
import ornament from '../foundations/Ornament.module.css'
import { Ornament } from '../foundations/Ornament.tsx'
import styles from './Slot.module.css'

interface Props extends Omit<ComponentProps<'button'>, 'children'> {
  label: string
  // An empty slot has none.
  icon?: IconName
  count?: number
  frame?: FrameName
}

export const Slot = ({ label, icon, count, frame = 'plain', className, ...rest }: Props) => (
  <button
    type="button"
    className={cx(ornament.host, styles.slot, className)}
    aria-label={count === undefined ? label : `${label} × ${count}`}
    {...rest}
  >
    <Ornament frame={frame} size="s" />
    {icon && <Icon name={icon} size="l" />}
    {count !== undefined && <span className={styles.count}>{count}</span>}
  </button>
)
