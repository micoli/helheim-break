import type { ComponentProps } from 'react'
import { cx } from '../foundations/cx.ts'
import type { FrameName } from '../foundations/frames.ts'
import { Icon } from '../foundations/Icon.tsx'
import type { IconName } from '../foundations/icons.ts'
import ornament from '../foundations/Ornament.module.css'
import { Ornament } from '../foundations/Ornament.tsx'
import styles from './Tile.module.css'

interface Props extends Omit<ComponentProps<'button'>, 'children'> {
  icon: IconName
  title: string
  text: string
  frame?: FrameName
}

// A whole block to press: beside one another on a computer, icon on the left on a phone.
export const Tile = ({ icon, title, text, frame = 'notch', className, ...rest }: Props) => (
  <button type="button" className={cx(ornament.host, styles.tile, className)} {...rest}>
    <Ornament frame={frame} />
    <Icon name={icon} size="l" />
    <strong>{title}</strong>
    <span>{text}</span>
  </button>
)
