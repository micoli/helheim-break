import type { ComponentProps } from 'react'
import { cx } from './cx.ts'
import styles from './Frame.module.css'
import type { FrameName, FrameSize } from './frames.ts'
import ornament from './Ornament.module.css'
import { Ornament } from './Ornament.tsx'

interface Props extends ComponentProps<'div'> {
  frame?: FrameName
  size?: FrameSize
  matter?: 'night' | 'stone'
}

export const Frame = ({ frame = 'plain', size = 'm', matter = 'night', className, children, ...rest }: Props) => (
  <div className={cx(ornament.host, styles.frame, styles[matter], className)} {...rest}>
    <Ornament frame={frame} size={size} />
    {children}
  </div>
)
