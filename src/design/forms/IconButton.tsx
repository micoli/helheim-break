import type { ComponentProps } from 'react'
import { cx } from '../foundations/cx.ts'
import { Icon } from '../foundations/Icon.tsx'
import type { IconName } from '../foundations/icons.ts'
import styles from './IconButton.module.css'

interface Props extends Omit<ComponentProps<'button'>, 'children'> {
  icon: IconName
  label: string
  look?: 'framed' | 'bare'
}

export const IconButton = ({ icon, label, look = 'bare', type = 'button', className, ...rest }: Props) => (
  <button className={cx(styles.button, styles[look], className)} type={type} aria-label={label} {...rest}>
    <Icon name={icon} />
  </button>
)
