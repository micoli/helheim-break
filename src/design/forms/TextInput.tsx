import type { ComponentProps } from 'react'
import { cx } from '../foundations/cx.ts'
import { useField } from './field.ts'
import styles from './input.module.css'

export const TextInput = ({ className, type = 'text', ...rest }: ComponentProps<'input'>) => (
  <input className={cx(styles.input, className)} type={type} {...useField()} {...rest} />
)
