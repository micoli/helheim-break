import type { ComponentProps, CSSProperties } from 'react'
import { cx } from './cx.ts'
import styles from './Grid.module.css'

interface Props extends ComponentProps<'div'> {
  // The narrowest a column may be: the number of columns follows from it.
  min?: number
}

export const Grid = ({ min = 260, className, style, ...rest }: Props) => (
  <div className={cx(styles.grid, className)} style={{ '--min': `${min}px`, ...style } as CSSProperties} {...rest} />
)
