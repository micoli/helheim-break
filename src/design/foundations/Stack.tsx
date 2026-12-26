import type { ComponentProps, CSSProperties } from 'react'
import { cx } from './cx.ts'
import styles from './Stack.module.css'

interface Props extends ComponentProps<'div'> {
  gap?: 1 | 2 | 3 | 4 | 5 | 6
  // Side by side, on several lines when there is no room.
  row?: boolean
}

export const Stack = ({ gap = 4, row = false, className, style, ...rest }: Props) => (
  <div
    className={cx(row ? styles.row : styles.column, className)}
    style={{ '--gap': `var(--space-${gap})`, ...style } as CSSProperties}
    {...rest}
  />
)
