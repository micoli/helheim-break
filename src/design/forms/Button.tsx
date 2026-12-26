import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'
import { Spinner } from '../feedback/Spinner.tsx'
import { cx } from '../foundations/cx.ts'
import { Icon } from '../foundations/Icon.tsx'
import type { IconName } from '../foundations/icons.ts'
import ornament from '../foundations/Ornament.module.css'
import { Ornament } from '../foundations/Ornament.tsx'
import styles from './Button.module.css'

interface Props extends ComponentProps<'button'> {
  look?: 'primary' | 'secondary' | 'tertiary' | 'danger'
  icon?: IconName
  loading?: boolean
  wide?: boolean
  // Gives the look of a button to the only child, such as a link.
  asChild?: boolean
}

const FRAMES = { primary: 'gem', secondary: 'chamfer', danger: 'notch', tertiary: null } as const

export const Button = ({
  look = 'secondary',
  icon,
  loading = false,
  wide = false,
  asChild = false,
  type = 'button',
  className,
  onClick,
  children,
  ...rest
}: Props) => {
  const Tag = asChild ? Slot.Root : 'button'
  const frame = FRAMES[look]
  return (
    <Tag
      className={cx(ornament.host, styles.button, styles[look], wide && styles.wide, className)}
      type={asChild ? undefined : type}
      aria-busy={loading || undefined}
      // Keeps the focus, unlike `disabled`.
      aria-disabled={loading || undefined}
      onClick={loading ? (event) => event.preventDefault() : onClick}
      {...rest}
    >
      {frame && <Ornament frame={frame} size="s" />}
      {loading ? <Spinner size="s" /> : icon && <Icon name={icon} size="s" />}
      <Slot.Slottable>{children}</Slot.Slottable>
    </Tag>
  )
}
