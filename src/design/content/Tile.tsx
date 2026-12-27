import type { ComponentProps, ReactElement } from 'react'
import { cx } from '../foundations/cx.ts'
import type { FrameName } from '../foundations/frames.ts'
import { Icon } from '../foundations/Icon.tsx'
import type { IconName } from '../foundations/icons.ts'
import ornament from '../foundations/Ornament.module.css'
import { Ornament } from '../foundations/Ornament.tsx'
import { Badge } from './Badge.tsx'
import styles from './Tile.module.css'

interface Props extends Omit<ComponentProps<'button'>, 'children'> {
  // Or a drawing in its place.
  icon: IconName | ReactElement
  title: string
  text: string
  frame?: FrameName
  // Set in the corner, to call for attention.
  badge?: string
}

// A whole block to press: beside one another on a computer, icon on the left on a phone.
export const Tile = ({ icon, title, text, frame = 'notch', badge, className, ...rest }: Props) => (
  <button type="button" className={cx(ornament.host, styles.tile, className)} {...rest}>
    <Ornament frame={frame} />
    {typeof icon === 'string' ? <Icon name={icon} size="l" /> : icon}
    {badge && (
      <em className={styles.badge}>
        <Badge>{badge}</Badge>
      </em>
    )}
    <strong>{title}</strong>
    <span>{text}</span>
  </button>
)
