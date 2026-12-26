import type { ComponentProps } from 'react'
import { cx } from './cx.ts'
import styles from './Text.module.css'

interface Props extends ComponentProps<'p'> {
  tone?: 'plain' | 'soft' | 'muted' | 'accent'
  size?: 'body' | 'small'
}

export const Text = ({ tone = 'plain', size = 'body', className, ...rest }: Props) => (
  <p className={cx(styles.text, styles[tone], styles[size], className)} {...rest} />
)
